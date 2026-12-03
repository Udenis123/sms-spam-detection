import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { DEFAULT_LANGUAGE } from "@/features/spam-check/types";
import { UI_STRINGS, type UiStrings } from "@/i18n/strings";

interface LanguageContextValue {
  language: string;
  setLanguage: (code: string) => void;
  t: UiStrings;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * One choice drives two things: the language the message is written in, and the language
 * the interface speaks. They are the same choice — someone writing a Kinyarwanda SMS is
 * reading Kinyarwanda — so keeping them apart would just be a second control to explain.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const t = UI_STRINGS[language] ?? UI_STRINGS[DEFAULT_LANGUAGE];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = t.dir;
    document.title = t.title;
  }, [language, t.dir, t.title]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside a LanguageProvider");
  return context;
}

/** Shorthand for the common case of only needing the words. */
export function useStrings(): UiStrings {
  return useLanguage().t;
}
