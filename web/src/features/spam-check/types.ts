export type SpamLabel = "spam" | "not_spam";

export interface Prediction {
  message: string;
  label: SpamLabel;
  is_spam: boolean;
  spam_probability: number;
  threshold: number;
  cleaned_text: string;
  source_language: string;
  source_language_name: string;
  translated_text: string | null;
  was_translated: boolean;
}

export interface Language {
  code: string;
  name: string;
  native_name: string;
}

export interface CheckMessageInput {
  message: string;
  language: string;
}

export const DEFAULT_LANGUAGE = "en";
