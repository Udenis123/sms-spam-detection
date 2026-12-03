import { ShieldAlert, ShieldCheck } from "lucide-react";

import { ProbabilityRing } from "@/components/ProbabilityRing";
import { Card, CardContent } from "@/components/ui/card";
import { useStrings } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

import type { Prediction } from "./types";

/**
 * The answer and nothing else: how sure, and which way.
 *
 * The threshold arithmetic, the translation trail and the cleaned token text were all
 * here once. They explained the model to a reader who had not asked, and they are still
 * in the API response for anyone who wants them — see GET /predict.
 */
export function VerdictCard({ prediction }: { prediction: Prediction }) {
  const t = useStrings();
  const { is_spam, spam_probability } = prediction;
  const Icon = is_spam ? ShieldAlert : ShieldCheck;

  // Confidence in the verdict given: 6.4% spam reads better as 93.6% clean.
  const ringValue = is_spam ? spam_probability : 1 - spam_probability;

  return (
    <div className="animate-rise">
      <Card className={cn("overflow-hidden border-2", is_spam ? "border-spam/50" : "border-safe/50")}>
        <div className={cn("animate-sweep h-1.5 w-full origin-left", is_spam ? "bg-spam" : "bg-safe")} />
        <CardContent className="pt-6">
          <div className="animate-rise flex flex-col items-center gap-6 [animation-delay:120ms] sm:flex-row sm:items-center sm:gap-8">
            <ProbabilityRing value={ringValue} isSpam={is_spam} />

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <span
                className={cn(
                  "mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full",
                  is_spam ? "bg-spam/15 text-spam" : "bg-safe/15 text-safe",
                )}
              >
                <Icon className="h-6 w-6" />
              </span>
              <p className="text-sm uppercase tracking-wider text-muted-foreground">{t.verdict}</p>
              <p
                className={cn(
                  "text-4xl font-extrabold tracking-tight sm:text-5xl",
                  is_spam ? "text-spam" : "text-safe",
                )}
              >
                {is_spam ? t.spam : t.notSpam}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
