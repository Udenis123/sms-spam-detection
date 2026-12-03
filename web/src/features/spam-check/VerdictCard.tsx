import { ArrowDown, Languages, ShieldAlert, ShieldCheck } from "lucide-react";

import { ProbabilityRing } from "@/components/ProbabilityRing";
import { Card, CardContent } from "@/components/ui/card";
import { useStrings } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

import { useLanguages } from "./hooks";

import type { Prediction } from "./types";

export function VerdictCard({ prediction }: { prediction: Prediction }) {
  const t = useStrings();
  const { data: languages } = useLanguages();
  const { is_spam, spam_probability, threshold, cleaned_text } = prediction;
  const { was_translated, translated_text, source_language, source_language_name, message } = prediction;
  const Icon = is_spam ? ShieldAlert : ShieldCheck;

  // The API names the source language in English; show it in its own name instead.
  const sourceName =
    languages?.find((language) => language.code === source_language)?.native_name ?? source_language_name;
  const cutoff = threshold.toFixed(2);
  const spamPercent = `${(spam_probability * 100).toFixed(1)}%`;

  // Show confidence in the verdict actually given: 6.4% spam reads better as 93.6% clean.
  const ringValue = is_spam ? spam_probability : 1 - spam_probability;

  return (
    <div className="animate-rise">
      <Card className={cn("overflow-hidden border-2", is_spam ? "border-spam/50" : "border-safe/50")}>
        <div
          className={cn(
            "animate-sweep h-1.5 w-full origin-left",
            is_spam ? "bg-spam" : "bg-safe",
          )}
        />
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
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                {is_spam ? t.cutoffAbove(cutoff) : t.cutoffBelow(spamPercent, cutoff)}
              </p>
            </div>
          </div>

          {was_translated && (
            <div className="animate-rise mt-6 space-y-2 rounded-lg border border-primary/25 bg-primary/5 p-4 [animation-delay:200ms]">
              <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary">
                <Languages className="h-3.5 w-3.5" />
                {t.translatedFrom(sourceName)}
              </p>
              <p className="text-sm italic text-muted-foreground">{message}</p>
              <ArrowDown className="h-4 w-4 text-primary/70" />
              <p className="text-sm font-medium text-foreground sm:text-base">{translated_text}</p>
              <p className="pt-1 text-xs text-muted-foreground">{t.translationNote}</p>
            </div>
          )}

          <details className="animate-rise group mt-5 rounded-lg border border-border/70 bg-background/40 p-4 [animation-delay:280ms]">
            <summary className="cursor-pointer list-none text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t.cleanedTitle}
              <span className="ml-1 inline-block transition-transform group-open:rotate-90">›</span>
            </summary>
            <p className="mt-3 break-words font-mono text-sm leading-relaxed text-foreground/90">
              {cleaned_text || <span className="italic text-muted-foreground">{t.cleanedEmpty}</span>}
            </p>
            <p className="mt-3 text-xs text-muted-foreground">{t.cleanedNote}</p>
          </details>
        </CardContent>
      </Card>
    </div>
  );
}
