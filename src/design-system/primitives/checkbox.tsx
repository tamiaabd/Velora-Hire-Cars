"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps
  extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  invalid?: boolean;
}

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, invalid, "aria-invalid": ariaInvalid, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-raised)] text-[var(--ds-color-on-brand)] shadow-[var(--ds-shadow-sm)] outline-none transition-[background-color,border-color,box-shadow] duration-[var(--ds-motion-fast)] hover:border-[var(--ds-color-accent)] focus-visible:shadow-[var(--ds-shadow-focus)] disabled:cursor-not-allowed disabled:border-[var(--ds-color-border)] disabled:bg-[var(--ds-color-disabled)] disabled:text-[var(--ds-color-disabled-foreground)] data-[state=checked]:border-[var(--ds-color-brand)] data-[state=checked]:bg-[var(--ds-color-brand)] data-[state=indeterminate]:border-[var(--ds-color-brand)] data-[state=indeterminate]:bg-[var(--ds-color-brand)] aria-[invalid=true]:border-[var(--ds-color-danger)]",
      className,
    )}
    aria-invalid={invalid || ariaInvalid || undefined}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center">
      {props.checked === "indeterminate" ? (
        <Minus aria-hidden className="h-3.5 w-3.5" />
      ) : (
        <Check aria-hidden className="h-3.5 w-3.5" />
      )}
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));

Checkbox.displayName = "Checkbox";
