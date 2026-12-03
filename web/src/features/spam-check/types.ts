export type SpamLabel = "spam" | "not_spam";

export interface Prediction {
  message: string;
  label: SpamLabel;
  is_spam: boolean;
  spam_probability: number;
  threshold: number;
  cleaned_text: string;
}

export interface CheckMessageInput {
  message: string;
}
