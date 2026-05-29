import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const useSiteContent = <T = any>(key: string) => {
  return useQuery({
    queryKey: ["site_content", key],
    queryFn: async (): Promise<T | null> => {
      try {
        const r = await api<{ key: string; value: any } | null>(`/public/site-content`, { query: { key } });
        return (r?.value as T) ?? null;
      } catch {
        return null;
      }
    },
  });
};

export const useSaveSiteContent = (key: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (value: any) => {
      await api(`/admin/site_content`, { method: "POST", json: { key, value } });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site_content", key] });
      toast.success("Saved");
    },
    onError: (e: any) => toast.error(e.message || "Save failed"),
  });
};
