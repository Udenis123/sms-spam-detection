import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldQuestion } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { useIsTyping } from "@/hooks/useIsTyping";
import type { UiStrings } from "@/i18n/strings";

import { LanguageSelect } from "./LanguageSelect";
import { DEFAULT_LANGUAGE } from "./types";

const MAX_MESSAGE_LENGTH = 2000;

/** Built per language so the validation messages speak it too. */
const buildSchema = (t: UiStrings) =>
  z.object({
    message: z.string().trim().min(1, t.messageRequired).max(MAX_MESSAGE_LENGTH, t.messageTooLong(MAX_MESSAGE_LENGTH)),
  });

export interface MessageFormValues {
  message: string;
  language: string;
}

interface MessageFormProps {
  onSubmit: (values: MessageFormValues) => void;
  isPending: boolean;
  /** The textarea lives here, so typing is detected here and reported up. */
  onTypingChange: (isTyping: boolean) => void;
}

export function MessageForm({ onSubmit, isPending, onTypingChange }: MessageFormProps) {
  const { language, t } = useLanguage();
  const schema = useMemo(() => buildSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<{ message: string }>({
    resolver: zodResolver(schema),
    defaultValues: { message: "" },
  });

  const message = watch("message");
  const isTyping = useIsTyping(message);

  useEffect(() => {
    onTypingChange(isTyping);
  }, [isTyping, onTypingChange]);

  return (
    <Card className="transition-shadow duration-500 focus-within:shadow-[0_0_0_1px_hsl(var(--primary)/0.4),0_18px_50px_-12px_hsl(var(--primary)/0.35)]">
      <CardContent className="pt-5 sm:pt-6">
        <form onSubmit={handleSubmit((values) => onSubmit({ ...values, language }))} className="space-y-4">
          <label htmlFor="message" className="sr-only">
            {t.messageLabel}
          </label>
          <Textarea
            id="message"
            placeholder={t.messagePlaceholder}
            aria-invalid={Boolean(errors.message)}
            {...register("message")}
          />

          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
            <span key={errors.message?.message ?? "none"} className="animate-rise text-spam">
              {errors.message?.message}
            </span>
            {/* dir="ltr": in an RTL page the bidi algorithm flips "0 / 2000" to "2000 / 0". */}
            <span dir="ltr" className="shrink-0 tabular-nums text-muted-foreground">
              {message.length} / {MAX_MESSAGE_LENGTH}
            </span>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <LanguageSelect />
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="w-full transition-transform active:scale-[0.98] sm:w-auto sm:min-w-44"
            >
              {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldQuestion className="h-5 w-5" />}
              {isPending ? (language === DEFAULT_LANGUAGE ? t.checking : t.translating) : t.check}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
