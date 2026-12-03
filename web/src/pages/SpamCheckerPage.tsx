import { useState } from "react";

import { AuroraBackground } from "@/components/AuroraBackground";
import { RobotAvatar, type RobotState } from "@/components/RobotAvatar";
import { MessageForm, type MessageFormValues } from "@/features/spam-check/MessageForm";
import { VerdictCard } from "@/features/spam-check/VerdictCard";
import { useCheckMessage } from "@/features/spam-check/hooks";
import { useStrings } from "@/contexts/LanguageContext";
import { useMinimumDuration } from "@/hooks/useMinimumDuration";
import type { Prediction } from "@/features/spam-check/types";

/** Long enough for the robot's "analysing" beat to register, short enough not to drag. */
const THINKING_FLOOR_MS = 750;

export default function SpamCheckerPage() {
  const t = useStrings();
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const { mutate, isPending } = useCheckMessage();

  const [isTyping, setIsTyping] = useState(false);
  const isChecking = useMinimumDuration(isPending, THINKING_FLOOR_MS);

  const handleSubmit = (values: MessageFormValues) => {
    mutate(values, { onSuccess: setPrediction });
  };

  const robotState = resolveRobotState({ isChecking, isTyping, prediction });

  return (
    <>
      <AuroraBackground />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-12 sm:px-6 sm:py-20">
        <h1 className="animate-drop bg-gradient-to-br from-white via-white to-primary/60 bg-clip-text text-center text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
          {t.title}
        </h1>

        <div className="animate-rise [animation-delay:60ms]">
          <RobotAvatar state={robotState} />
        </div>

        <div className="animate-rise [animation-delay:120ms]">
          <MessageForm onSubmit={handleSubmit} isPending={isChecking} onTypingChange={setIsTyping} />
        </div>

        {prediction && (
          /* Re-keying on the result restarts the entrance, so each new check animates in. */
          <VerdictCard key={prediction.message + prediction.spam_probability} prediction={prediction} />
        )}
      </main>
    </>
  );
}

interface RobotStateInput {
  isChecking: boolean;
  isTyping: boolean;
  prediction: Prediction | null;
}

/** Scoring outranks typing, and typing outranks the last verdict. */
function resolveRobotState({ isChecking, isTyping, prediction }: RobotStateInput): RobotState {
  if (isChecking) return "thinking";
  if (isTyping) return "reading";
  if (prediction) return prediction.is_spam ? "spam" : "safe";
  return "idle";
}
