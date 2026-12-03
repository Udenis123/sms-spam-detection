import { Check, ChevronsUpDown, Languages } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { useLanguages } from "./hooks";
import { DEFAULT_LANGUAGE, type Language } from "./types";

const FALLBACK: Language[] = [{ code: DEFAULT_LANGUAGE, name: "English", native_name: "English" }];

interface LanguageSelectProps {
  value: string;
  onChange: (code: string) => void;
}

export function LanguageSelect({ value, onChange }: LanguageSelectProps) {
  const [open, setOpen] = React.useState(false);
  const { data, isLoading } = useLanguages();
  const languages = data ?? FALLBACK;
  const selected = languages.find((language) => language.code === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label="Message language"
          disabled={isLoading}
          className="w-full justify-between font-normal transition-transform active:scale-[0.98] sm:w-56"
        >
          <span className="flex items-center gap-2 truncate">
            <Languages className="h-4 w-4 shrink-0 text-primary" />
            {isLoading ? "Loading…" : (selected?.native_name ?? "Choose a language")}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(20rem,calc(100vw-2rem))]">
        <Command>
          <CommandInput placeholder="Search languages…" />
          <CommandList>
            <CommandEmpty>No language matches.</CommandEmpty>
            {languages.map((language) => (
              <CommandItem
                key={language.code}
                value={`${language.native_name} ${language.name}`}
                onSelect={() => {
                  onChange(language.code);
                  setOpen(false);
                }}
              >
                <Check className={cn("h-4 w-4 shrink-0", language.code === value ? "opacity-100" : "opacity-0")} />
                <span className="flex flex-1 items-baseline justify-between gap-3">
                  <span className="font-medium">{language.native_name}</span>
                  {language.native_name !== language.name && (
                    <span className="text-xs text-muted-foreground">{language.name}</span>
                  )}
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
