import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { checkMessage, getHealth } from "./api";

export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useCheckMessage() {
  return useMutation({
    mutationFn: checkMessage,
    onError: (error: Error) => toast.error(error.message),
  });
}
