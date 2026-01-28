import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type CreateCostCenterRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useCostCenters() {
  return useQuery({
    queryKey: [api.costCenters.list.path],
    queryFn: async () => {
      const res = await fetch(api.costCenters.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch cost centers");
      return api.costCenters.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCostCenter() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateCostCenterRequest) => {
      const res = await fetch(api.costCenters.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create cost center");
      return api.costCenters.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.costCenters.list.path] });
      toast({ title: "Success", description: "Cost Center created successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
