import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { useStrings } from "@/contexts/LanguageContext";
import { ApiUnreachableError } from "@/lib/api";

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
  const t = useStrings();

  return useMutation({
    mutationFn: checkMessage,
    onError: (error: Error) => {
      if (error instanceof ApiUnreachableError) {
        toast.error(t.apiUnreachable(error.url), { description: "uvicorn api.main:app" });
        return;
      }
      toast.error(error.message);
    },
  });
}
