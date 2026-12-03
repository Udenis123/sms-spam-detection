import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { checkMessage, getLanguages } from "./api";

export function useLanguages() {
  return useQuery({
    queryKey: ["languages"],
    queryFn: getLanguages,
    staleTime: Infinity,
    retry: false,
  });
}

export function useCheckMessage() {
  return useMutation({
    mutationFn: checkMessage,
    onError: (error: Error) => toast.error(error.message),
  });
}
