import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn, formatPercent } from "@/lib/utils";

import type { Prediction } from "./types";

interface VerdictCardProps {
  prediction: Prediction;
}

export function VerdictCard({ prediction }: VerdictCardProps) {
  const { is_spam, spam_probability, threshold, cleaned_text } = prediction;
  const Icon = is_spam ? ShieldAlert : ShieldCheck;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <Card className={cn("overflow-hidden border-2", is_spam ? "border-spam/50" : "border-safe/50")}>
        <div className={cn("h-1.5 w-full", is_spam ? "bg-spam" : "bg-safe")} />
        <CardContent className="pt-5 sm:pt-6">
          <div className="flex items-center gap-4">
            <span
              className={cn(
                "flex h-14 w-14 shrink-0 items-center justify-center rounded-full sm:h-16 sm:w-16",
                is_spam ? "bg-spam/15 text-spam" : "bg-safe/15 text-safe",
              )}
            >
              <Icon className="h-7 w-7 sm:h-8 sm:w-8" />
            </span>
            <div className="min-w-0">
              <p className="text-sm uppercase tracking-wider text-muted-foreground">Verdict</p>
              <p
                className={cn(
                  "text-3xl font-extrabold tracking-tight sm:text-4xl",
                  is_spam ? "text-spam" : "text-safe",
                )}
              >
                {is_spam ? "Spam" : "Not spam"}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex items-baseline justify-between text-sm sm:text-base">
              <span className="text-muted-foreground">Spam probability</span>
              <span className="text-2xl font-bold tabular-nums sm:text-3xl">
                {formatPercent(spam_probability)}
              </span>
            </div>

            <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn("h-full rounded-full", is_spam ? "bg-spam" : "bg-safe")}
                initial={{ width: 0 }}
                animate={{ width: `${spam_probability * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>

            {/* The threshold marker makes the verdict explainable, not just asserted. */}
            <div className="relative h-5">
              <div
                className="absolute top-0 -translate-x-1/2 text-center"
                style={{ left: `${threshold * 100}%` }}
              >
                <div className="mx-auto h-2 w-px bg-muted-foreground/60" />
                <span className="whitespace-nowrap text-[0.7rem] text-muted-foreground">
                  threshold {threshold.toFixed(2)}
                </span>
              </div>
            </div>

            <p className="pt-3 text-sm text-muted-foreground sm:text-base">
              {formatPercent(spam_probability)} is{" "}
              <strong className="text-foreground">{is_spam ? "at or above" : "below"}</strong> the{" "}
              {threshold.toFixed(2)} cut-off, so the message is labelled{" "}
              <strong className="text-foreground">{is_spam ? "spam" : "not spam"}</strong>.
            </p>
          </div>

          <details className="group mt-5 rounded-md border border-border/70 bg-background/40 p-4">
            <summary className="cursor-pointer list-none text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              What the model actually read
              <span className="ml-1 inline-block transition-transform group-open:rotate-90">›</span>
            </summary>
            <p className="mt-3 break-words font-mono text-sm leading-relaxed text-foreground/90">
              {cleaned_text || <span className="italic text-muted-foreground">nothing left after cleaning</span>}
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Links, phone numbers, money amounts and digits are replaced with tokens before scoring, exactly as
              in training.
            </p>
          </details>
        </CardContent>
      </Card>
    </motion.div>
  );
}
