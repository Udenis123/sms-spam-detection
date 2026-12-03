import { useState } from "react";

import { AuroraBackground } from "@/components/AuroraBackground";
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
    <>
      <AuroraBackground />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-12 sm:px-6 sm:py-20">
        <h1 className="animate-drop bg-gradient-to-br from-white via-white to-primary/60 bg-clip-text text-center text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
          SMS Spam Detector
        </h1>

        <div className="animate-rise [animation-delay:100ms]">
          <MessageForm onSubmit={handleSubmit} isPending={isPending} />
        </div>

        {prediction && (
          /* Re-keying on the result restarts the entrance, so each new check animates in. */
          <VerdictCard key={prediction.message + prediction.spam_probability} prediction={prediction} />
        )}
      </main>
    </>
  );
}
