import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex min-h-6 items-center gap-1.5 rounded-[var(--ds-radius-full)] border px-2.5 py-0.5 text-xs font-semibold leading-5",
  {
    variants: {
      tone: {
        neutral:
          "border-[var(--ds-color-border)] bg-[var(--ds-color-surface-interactive)] text-[var(--ds-color-foreground)]",
        accent:
          "border-transparent bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-accent)]",
        success:
          "border-transparent bg-[var(--ds-color-success-soft)] text-[var(--ds-color-success)]",
        warning:
          "border-transparent bg-[var(--ds-color-warning-soft)] text-[var(--ds-color-warning)]",
        danger: "border-transparent bg-[var(--ds-color-danger-soft)] text-[var(--ds-color-danger)]",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
