import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const inputVariants = cva(
  "flex w-full rounded-[var(--ds-radius-md)] border bg-[var(--ds-color-surface-raised)] px-3 text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-sm)] outline-none transition-[border-color,box-shadow,background-color] duration-[var(--ds-motion-fast)] placeholder:text-[var(--ds-color-foreground-subtle)] hover:border-[var(--ds-color-border-strong)] focus:border-[var(--ds-color-focus)] focus:shadow-[var(--ds-shadow-focus)] disabled:cursor-not-allowed disabled:border-[var(--ds-color-border)] disabled:bg-[var(--ds-color-disabled)] disabled:text-[var(--ds-color-disabled-foreground)] aria-[invalid=true]:border-[var(--ds-color-danger)] aria-[invalid=true]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--ds-color-danger)_18%,transparent)]",
  {
    variants: {
      size: {
        sm: "min-h-[var(--ds-control-sm)] text-sm",
        md: "min-h-[var(--ds-control-md)] text-sm",
        lg: "min-h-[var(--ds-control-lg)] text-base",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, size, type, "aria-invalid": ariaInvalid, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(inputVariants({ size }), className)}
      aria-invalid={invalid || ariaInvalid || undefined}
      {...props}
    />
  ),
);

Input.displayName = "Input";
