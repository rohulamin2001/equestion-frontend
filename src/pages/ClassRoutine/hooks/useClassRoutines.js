import apiClient from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useClassRoutines(search = "") {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: ["classRoutines", search],
    queryFn: async () => {
      const params = {};
      if (search.trim()) params.search = search.trim();
      const res = await apiClient.get("/class-routines", { params });
      return res.data?.routines || [];
    },
    staleTime: 30_000,
  });

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post("/class-routines", payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classRoutines"] });
      toast.success(data?.message || "নতুন ক্লাস রুটিন তৈরি হয়েছে।");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error || "ক্লাস রুটিন তৈরি করা যায়নি।",
      );
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: async ({ id, ...payload }) => {
      const res = await apiClient.post(`/class-routines/${id}/duplicate`, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classRoutines"] });
      toast.success(data?.message || "রুটিনের কপি তৈরি হয়েছে।");
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || "রুটিন কপি করা যায়নি।");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await apiClient.delete(`/class-routines/${id}`);
      return { id, data: res.data };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classRoutines"] });
      toast.success("ক্লাস রুটিন মুছে ফেলা হয়েছে।");
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.error || "ক্লাস রুটিন মুছে ফেলা যায়নি।",
      );
    },
  });

  return {
    routines: listQuery.data || [],
    loading: listQuery.isLoading,
    error: listQuery.error
      ? listQuery.error.response?.data?.error || "রুটিন তালিকা লোড করা যায়নি।"
      : null,
    refetch: listQuery.refetch,
    createMutation,
    duplicateMutation,
    deleteMutation,
  };
}
