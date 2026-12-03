import * as React from "react";

import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[9rem] w-full resize-y rounded-md border border-input bg-background/60 px-4 py-3 text-base leading-relaxed",
        "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:cursor-not-allowed disabled:opacity-50 md:text-lg",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
