import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send, Sparkles } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

import { ThresholdSelect } from "./ThresholdSelect";
import { DEFAULT_THRESHOLD } from "./types";

const MAX_MESSAGE_LENGTH = 2000;

const schema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Type or paste a message to check.")
    .max(MAX_MESSAGE_LENGTH, `Keep it under ${MAX_MESSAGE_LENGTH} characters.`),
  threshold: z.number().min(0).max(1),
});

export type MessageFormValues = z.infer<typeof schema>;

const EXAMPLES = [
  {
    label: "Classic spam",
    text: "URGENT! You have won a 1 week FREE membership in our £100,000 Prize Jackpot! Txt the word CLAIM to No: 81010",
  },
  { label: "Ordinary message", text: "Hey, are we still on for lunch tomorrow? I can be there by 12." },
  {
    label: "Modern scam",
    text: "Your parcel could not be delivered. Please pay the 1.99 redelivery fee at www.parcel-fee.com",
  },
];

interface MessageFormProps {
  onSubmit: (values: MessageFormValues) => void;
  isPending: boolean;
}

export function MessageForm({ onSubmit, isPending }: MessageFormProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MessageFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { message: "", threshold: DEFAULT_THRESHOLD },
  });

  const message = watch("message");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Check a message</CardTitle>
        <CardDescription>Paste an SMS below and the model will score it.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="message" className="sr-only">
              SMS message
            </label>
            <Textarea
              id="message"
              placeholder="e.g. Congratulations! You have won a $1000 gift card. Call 08001234567 now to claim"
              aria-invalid={Boolean(errors.message)}
              {...register("message")}
            />
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="text-spam">{errors.message?.message}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {message.length} / {MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Try an example</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((example) => (
                <Button
                  key={example.label}
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setValue("message", example.text, { shouldValidate: true })}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {example.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Controller
              name="threshold"
              control={control}
              render={({ field }) => <ThresholdSelect value={field.value} onChange={field.onChange} />}
            />
            <Button type="submit" size="lg" disabled={isPending} className="w-full sm:w-auto">
              {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              {isPending ? "Checking…" : "Check message"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
