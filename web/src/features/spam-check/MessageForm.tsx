import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldQuestion } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useIsTyping } from "@/hooks/useIsTyping";

import { LanguageSelect } from "./LanguageSelect";
import { DEFAULT_LANGUAGE } from "./types";

const MAX_MESSAGE_LENGTH = 2000;

const schema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Type or paste a message to check.")
    .max(MAX_MESSAGE_LENGTH, `Keep it under ${MAX_MESSAGE_LENGTH} characters.`),
  language: z.string().min(2),
});

export type MessageFormValues = z.infer<typeof schema>;

interface MessageFormProps {
  onSubmit: (values: MessageFormValues) => void;
  isPending: boolean;
  /** The textarea lives here, so typing is detected here and reported up. */
  onTypingChange: (isTyping: boolean) => void;
}

export function MessageForm({ onSubmit, isPending, onTypingChange }: MessageFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<MessageFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { message: "", language: DEFAULT_LANGUAGE },
  });

  const message = watch("message");
  const language = watch("language");
  const isTyping = useIsTyping(message);

  useEffect(() => {
    onTypingChange(isTyping);
  }, [isTyping, onTypingChange]);

  return (
    <Card className="transition-shadow duration-500 focus-within:shadow-[0_0_0_1px_hsl(var(--primary)/0.4),0_18px_50px_-12px_hsl(var(--primary)/0.35)]">
      <CardContent className="pt-5 sm:pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <label htmlFor="message" className="sr-only">
            SMS message
          </label>
          <Textarea
            id="message"
            placeholder="Paste an SMS message here…"
            aria-invalid={Boolean(errors.message)}
            {...register("message")}
          />

          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
            <span key={errors.message?.message ?? "none"} className="animate-rise text-spam">
              {errors.message?.message}
            </span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {message.length} / {MAX_MESSAGE_LENGTH}
            </span>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <Controller
              name="language"
              control={control}
              render={({ field }) => <LanguageSelect value={field.value} onChange={field.onChange} />}
            />
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="w-full transition-transform active:scale-[0.98] sm:w-auto sm:min-w-44"
            >
              {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldQuestion className="h-5 w-5" />}
              {isPending ? (language === DEFAULT_LANGUAGE ? "Checking…" : "Translating…") : "Check"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
