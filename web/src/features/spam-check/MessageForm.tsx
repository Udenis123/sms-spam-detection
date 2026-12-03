import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const MAX_MESSAGE_LENGTH = 2000;

const schema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Type or paste a message to check.")
    .max(MAX_MESSAGE_LENGTH, `Keep it under ${MAX_MESSAGE_LENGTH} characters.`),
});

export type MessageFormValues = z.infer<typeof schema>;

interface MessageFormProps {
  onSubmit: (values: MessageFormValues) => void;
  isPending: boolean;
}

export function MessageForm({ onSubmit, isPending }: MessageFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MessageFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { message: "" },
  });

  return (
    <Card>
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
          {errors.message && <p className="text-sm text-spam">{errors.message.message}</p>}
          <Button type="submit" size="lg" disabled={isPending} className="w-full">
            {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            {isPending ? "Checking…" : "Check"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
