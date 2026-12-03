import { assertApiOk, globalFetch } from "@/lib/api";

import type { CheckMessageInput, Prediction } from "./types";

export async function checkMessage(input: CheckMessageInput): Promise<Prediction> {
  return assertApiOk(await globalFetch<Prediction>("/predict", { method: "POST", body: input }));
}
