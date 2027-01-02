import axios from "axios";
import { toast } from "sonner";
import { getPersistentDeviceId } from "./deviceId";

let inMemoryToken = null;
let impersonatingFlag = false;
const accessTokenListeners = new Set();

export const subscribeAccessToken = (listener) => {
  accessTokenListeners.add(listener);
  return () => {
    accessTokenListeners.delete(listener);
  };
};

export const setAccessToken = (token) => {
  inMemoryToken = token;
  accessTokenListeners.forEach((listener) => listener(token));
};

export const getAccessToken = () => {
  return inMemoryToken;
};

export const setImpersonating = (active) => {
  impersonatingFlag = Boolean(active);
};

export const getIsImpersonating = () => impersonatingFlag;

const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request Interceptor: Attach Access Token & persistent Device ID
apiClient.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  const deviceId = getPersistentDeviceId();
  if (deviceId) {
    config.headers["X-Device-Id"] = deviceId;
  }
  return config;
});

// Response Interceptor: Auto-refresh access token on 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      const errorData = error.response.data;

      // Concurrent login warning
      if (
        errorData?.code === "CONCURRENT_LOGIN" ||
        (typeof errorData?.error === "string" &&
          errorData.error.includes("অন্য একটি ডিভাইসে"))
      ) {
        toast.error(
          "অন্য একটি ডিভাইসে আপনার অ্যাকাউন্টে লগইন করা হয়েছে। নিরাপত্তা কারণে এই ডিভাইস থেকে লগআউট করা হলো।",
          { duration: 5000 },
        );
        setAccessToken(null);
        return Promise.reject(error);
      }

      // Do not refresh or mutate tokens during read-only impersonation or on auth endpoints
      if (
        impersonatingFlag ||
        originalRequest.url?.includes("/auth/refresh") ||
        originalRequest.url?.includes("/auth/login") ||
        originalRequest.url?.includes("/affiliate/login") ||
        originalRequest.url?.includes("/affiliate/register")
      ) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await apiClient.post("/auth/refresh");
        const newToken = refreshResponse.data.accessToken;
        setAccessToken(newToken);
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        setAccessToken(null);
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
