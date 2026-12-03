import { Check, ChevronsUpDown, SlidersHorizontal } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { THRESHOLD_OPTIONS } from "./types";

interface ThresholdSelectProps {
  value: number;
  onChange: (value: number) => void;
}

export function ThresholdSelect({ value, onChange }: ThresholdSelectProps) {
  const [open, setOpen] = React.useState(false);
  const selected = THRESHOLD_OPTIONS.find((option) => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label="Decision threshold"
          className="w-full justify-between font-normal sm:w-72"
        >
          <span className="flex items-center gap-2 truncate">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" />
            {selected?.label ?? "Choose a threshold…"}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(22rem,calc(100vw-2rem))]">
        <Command>
          <CommandInput placeholder="Search thresholds…" />
          <CommandList>
            <CommandEmpty>No threshold matches.</CommandEmpty>
            {THRESHOLD_OPTIONS.map((option) => (
              <CommandItem
                key={option.value}
                value={`${option.label} ${option.hint}`}
                onSelect={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                <Check
                  className={cn("mt-0.5 h-4 w-4 shrink-0", option.value === value ? "opacity-100" : "opacity-0")}
                />
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.hint}</span>
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
