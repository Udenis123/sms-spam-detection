import { assertApiOk, globalFetch } from "@/lib/api";

import type { CheckMessageInput, Health, Prediction } from "./types";

export async function checkMessage(input: CheckMessageInput): Promise<Prediction> {
  return assertApiOk(await globalFetch<Prediction>("/predict", { method: "POST", body: input }));
}

export async function getHealth(): Promise<Health> {
  return assertApiOk(await globalFetch<Health>("/health"));
}
