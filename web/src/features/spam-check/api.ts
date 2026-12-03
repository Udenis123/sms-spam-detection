import { assertApiOk, globalFetch } from "@/lib/api";

import type { CheckMessageInput, Language, Prediction } from "./types";

export async function checkMessage(input: CheckMessageInput): Promise<Prediction> {
  return assertApiOk(await globalFetch<Prediction>("/predict", { method: "POST", body: input }));
}

export async function getLanguages(): Promise<Language[]> {
  const body = await assertApiOk(await globalFetch<{ languages: Language[] }>("/languages"));
  return body.languages;
}
