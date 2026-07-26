import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  resize?: "none" | "vertical";
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      invalid,
      resize = "vertical",
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-28 w-full rounded-[var(--ds-radius-md)] border bg-[var(--ds-color-surface-raised)] px-3 py-3 text-sm text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-sm)] outline-none transition-[border-color,box-shadow,background-color] duration-[var(--ds-motion-fast)] placeholder:text-[var(--ds-color-foreground-subtle)] hover:border-[var(--ds-color-border-strong)] focus:border-[var(--ds-color-focus)] focus:shadow-[var(--ds-shadow-focus)] disabled:cursor-not-allowed disabled:bg-[var(--ds-color-disabled)] disabled:text-[var(--ds-color-disabled-foreground)] aria-[invalid=true]:border-[var(--ds-color-danger)]",
        resize === "none" ? "resize-none" : "resize-y",
        className,
      )}
      aria-invalid={invalid || ariaInvalid || undefined}
      {...props}
    />
  ),
);

Textarea.displayName = "Textarea";
