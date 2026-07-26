"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root ref={ref} className={cn("grid gap-3", className)} {...props} />
));

RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;

export interface RadioItemProps
  extends React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> {
  invalid?: boolean;
}

export const RadioItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  RadioItemProps
>(({ className, invalid, "aria-invalid": ariaInvalid, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    className={cn(
      "aspect-square h-5 w-5 shrink-0 rounded-full border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-raised)] text-[var(--ds-color-brand)] shadow-[var(--ds-shadow-sm)] outline-none transition-[border-color,box-shadow] duration-[var(--ds-motion-fast)] hover:border-[var(--ds-color-accent)] focus-visible:shadow-[var(--ds-shadow-focus)] disabled:cursor-not-allowed disabled:bg-[var(--ds-color-disabled)] disabled:text-[var(--ds-color-disabled-foreground)] data-[state=checked]:border-[var(--ds-color-brand)] aria-[invalid=true]:border-[var(--ds-color-danger)]",
      className,
    )}
    aria-invalid={invalid || ariaInvalid || undefined}
    {...props}
  >
    <RadioGroupPrimitive.Indicator className="flex h-full w-full items-center justify-center after:block after:h-2.5 after:w-2.5 after:rounded-full after:bg-current" />
  </RadioGroupPrimitive.Item>
));

RadioItem.displayName = RadioGroupPrimitive.Item.displayName;
