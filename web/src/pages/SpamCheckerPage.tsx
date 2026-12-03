import { useState } from "react";

import { MessageForm, type MessageFormValues } from "@/features/spam-check/MessageForm";
import { VerdictCard } from "@/features/spam-check/VerdictCard";
import { useCheckMessage } from "@/features/spam-check/hooks";
import type { Prediction } from "@/features/spam-check/types";

export default function SpamCheckerPage() {
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const { mutate, isPending } = useCheckMessage();

  const handleSubmit = (values: MessageFormValues) => {
    mutate(values, { onSuccess: setPrediction });
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-12 sm:px-6 sm:py-20">
      <h1 className="text-center text-3xl font-extrabold tracking-tight sm:text-5xl">SMS Spam Detector</h1>

      <MessageForm onSubmit={handleSubmit} isPending={isPending} />

      {prediction && <VerdictCard prediction={prediction} />}
    </main>
  );
}
