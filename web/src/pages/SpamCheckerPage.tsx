import { ShieldCheck } from "lucide-react";
import { useState } from "react";

import { MessageForm, type MessageFormValues } from "@/features/spam-check/MessageForm";
import { ModelInfo } from "@/features/spam-check/ModelInfo";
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
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:gap-8 sm:px-6 sm:py-16">
      <header className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">SMS Spam Detector</h1>
          <p className="mx-auto max-w-xl text-base text-muted-foreground sm:text-lg">
            Paste a text message and find out whether it is spam — with the probability behind the answer, not
            just a label.
          </p>
        </div>
        <ModelInfo />
      </header>

      <MessageForm onSubmit={handleSubmit} isPending={isPending} />

      {prediction && <VerdictCard prediction={prediction} />}

      <footer className="pt-4 text-center text-xs text-muted-foreground sm:text-sm">
        Trained on the UCI SMS Spam Collection (5,097 cleaned English messages). The test split was used once:
        accuracy 98.6%, precision 94.3%, recall 93.3%.
      </footer>
    </main>
  );
}
