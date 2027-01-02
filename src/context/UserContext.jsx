import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useState } from "react";
import apiClient, {
  getAccessToken,
  setAccessToken,
  setImpersonating,
  subscribeAccessToken,
} from "../lib/apiClient";

const ALLOWED_IMPERSONATION_RETURN_PATHS = [
  "/dashboard/subscribers",
  "/dashboard/staff",
];
const DEFAULT_IMPERSONATION_RETURN_PATH = "/dashboard/subscribers";

const resolveReturnPath = (path) =>
  ALLOWED_IMPERSONATION_RETURN_PATHS.includes(path)
    ? path
    : DEFAULT_IMPERSONATION_RETURN_PATH;

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const [authToken, setAuthToken] = useState(() => getAccessToken());
  const [isInitializing, setIsInitializing] = useState(true);
  const [isAuthDrawerOpen, setIsAuthDrawerOpen] = useState(false);
  const [drawerDefaultTab, setDrawerDefaultTab] = useState("login"); // 'login' or 'register'
  const [savedAdminToken, setSavedAdminToken] = useState(null);
  const [isImpersonation, setIsImpersonation] = useState(false);
  const [impersonationReturnTo, setImpersonationReturnTo] = useState(
    DEFAULT_IMPERSONATION_RETURN_PATH,
  );

  // Keep React state synced with in-memory access token updates (including 401 refresh interceptor)
  useEffect(() => {
    return subscribeAccessToken((token) => {
      setAuthToken(token);
    });
  }, []);

  // Attempt token restore from httpOnly refresh cookie on app init
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await apiClient.post("/auth/refresh");
        const token = response.data?.accessToken;
        if (token) {
          if (response.data?.user) {
            queryClient.setQueryData(["userProfile", token], response.data.user);
          }
          setAccessToken(token);
        }
      } catch {
        // No active session or cookie expired
        setAccessToken(null);
      } finally {
        setIsInitializing(false);
      }
    };
    restoreSession();
  }, [queryClient]);

  // Fetch current user profile when access token exists
  const {
    data: userProfile,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["userProfile", authToken],
    queryFn: async () => {
      const token = getAccessToken();
      if (!token) return null;
      const response = await apiClient.get("/auth/me");
      return response.data.user;
    },
    enabled: !isInitializing && !!authToken,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const openAuthDrawer = (tab = "login") => {
    setDrawerDefaultTab(tab);
    setIsAuthDrawerOpen(true);
  };

  const closeAuthDrawer = () => {
    setIsAuthDrawerOpen(false);
  };

  const establishSession = async (accessToken, fallbackUser = null) => {
    if (!accessToken) return null;
    setAccessToken(accessToken);
    try {
      const profile = await queryClient.fetchQuery({
        queryKey: ["userProfile", accessToken],
        queryFn: async () => {
          const response = await apiClient.get("/auth/me");
          return response.data.user;
        },
        staleTime: 5 * 60 * 1000,
      });
      setIsAuthDrawerOpen(false);
      return profile || fallbackUser;
    } catch (err) {
      if (fallbackUser) {
        queryClient.setQueryData(["userProfile", accessToken], fallbackUser);
        setIsAuthDrawerOpen(false);
        return fallbackUser;
      }
      throw err;
    }
  };

  const login = async (phoneNumber, password) => {
    const response = await apiClient.post("/auth/login", {
      phoneNumber,
      password,
    });
    if (response.data?.code === "PHONE_NOT_VERIFIED" || response.data?.requires2FA) {
      return response.data; // Needs OTP or 2FA verification
    }
    if (response.data?.accessToken) {
      const profile = await establishSession(
        response.data.accessToken,
        response.data.user,
      );
      return {
        ...response.data,
        user: profile || response.data.user,
      };
    }
    return response.data;
  };

  const complete2FALogin = async (accessToken, fallbackUser = null) => {
    return establishSession(accessToken, fallbackUser);
  };

  const startImpersonation = async (
    impersonationToken,
    returnTo = DEFAULT_IMPERSONATION_RETURN_PATH,
  ) => {
    if (!impersonationToken) return;
    const previousToken = getAccessToken();
    setSavedAdminToken(previousToken);
    setImpersonationReturnTo(resolveReturnPath(returnTo));
    setImpersonating(true);
    setIsImpersonation(true);
    queryClient.clear();
    setAccessToken(impersonationToken);
    try {
      await queryClient.fetchQuery({
        queryKey: ["userProfile", impersonationToken],
        queryFn: async () => {
          const response = await apiClient.get("/auth/me");
          return response.data.user;
        },
        staleTime: 5 * 60 * 1000,
      });
    } catch (err) {
      setImpersonating(false);
      setIsImpersonation(false);
      setImpersonationReturnTo(DEFAULT_IMPERSONATION_RETURN_PATH);
      setSavedAdminToken(null);
      setAccessToken(previousToken);
      queryClient.clear();
      throw err;
    }
  };

  const exitImpersonation = async () => {
    const returnPath = resolveReturnPath(impersonationReturnTo);
    setImpersonating(false);
    setIsImpersonation(false);
    setImpersonationReturnTo(DEFAULT_IMPERSONATION_RETURN_PATH);
    let restoredToken = savedAdminToken;
    if (!restoredToken) {
      try {
        const res = await apiClient.post("/auth/refresh");
        restoredToken = res.data?.accessToken || null;
      } catch {
        restoredToken = null;
      }
    }
    setSavedAdminToken(null);
    queryClient.clear();
    setAccessToken(restoredToken);
    if (restoredToken) {
      await queryClient.fetchQuery({
        queryKey: ["userProfile", restoredToken],
        queryFn: async () => {
          const response = await apiClient.get("/auth/me");
          return response.data.user;
        },
        staleTime: 5 * 60 * 1000,
      });
    }
    return returnPath;
  };

  const logout = async () => {
    try {
      if (isImpersonation) {
        await exitImpersonation();
        return;
      }
      await apiClient.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      if (!isImpersonation) {
        setIsAuthDrawerOpen(false);
        setAccessToken(null);
        queryClient.clear();
        queryClient.setQueryData(["userProfile", null], null);
      }
    }
  };

  return (
    <UserContext.Provider
      value={{
        userProfile,
        role: userProfile?.role || "Subscriber",
        loading: isInitializing || (!!authToken && isLoading),
        refreshProfile: refetch,
        isAuthDrawerOpen,
        drawerDefaultTab,
        openAuthDrawer,
        closeAuthDrawer,
        login,
        complete2FALogin,
        logout,
        isImpersonation,
        impersonationReturnTo,
        startImpersonation,
        exitImpersonation,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserContext must be used within a UserProvider");
  }
  return context;
};
