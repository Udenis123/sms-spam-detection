export type SpamLabel = "spam" | "not_spam";

export interface Prediction {
  message: string;
  label: SpamLabel;
  is_spam: boolean;
  spam_probability: number;
  threshold: number;
  cleaned_text: string;
}

export interface Health {
  status: "ok";
  model_name: string;
  default_threshold: number;
  active_threshold: number;
  trained_at: string;
  test_metrics: Record<string, number>;
}

export interface CheckMessageInput {
  message: string;
  threshold?: number;
}

export interface ThresholdOption {
  value: number;
  label: string;
  hint: string;
}

/** The decision cut-off is a known, small set of useful settings, so it is a select. */
export const THRESHOLD_OPTIONS: ThresholdOption[] = [
  { value: 0.3, label: "Sensitive — 0.30", hint: "Catches more spam, more false alarms" },
  { value: 0.5, label: "Balanced — 0.50", hint: "The default the model was measured at" },
  { value: 0.7, label: "Strict — 0.70", hint: "~95% precision on validation, misses more spam" },
  { value: 0.9, label: "Very strict — 0.90", hint: "Only the most obvious spam is flagged" },
];

export const DEFAULT_THRESHOLD = 0.5;
