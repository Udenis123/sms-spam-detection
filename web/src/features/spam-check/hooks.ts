import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { checkMessage } from "./api";

export function useCheckMessage() {
  return useMutation({
    mutationFn: checkMessage,
    onError: (error: Error) => toast.error(error.message),
  });
}
