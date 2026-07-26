import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const surfaceVariants = cva("rounded-[var(--ds-radius-lg)] border", {
  variants: {
    variant: {
      default: "border-[var(--ds-color-border)] bg-[var(--ds-color-surface)]",
      raised:
        "border-[var(--ds-color-border)] bg-[var(--ds-color-surface-raised)] shadow-[var(--ds-shadow-md)]",
      interactive:
        "border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] transition-[border-color,background-color,box-shadow] duration-[var(--ds-motion-standard)] hover:border-[var(--ds-color-border-strong)] hover:bg-[var(--ds-color-surface-interactive)]",
      contrast:
        "border-transparent bg-[var(--ds-color-surface-contrast)] text-[var(--ds-color-foreground-inverse)]",
    },
    padding: {
      none: "p-0",
      sm: "p-4",
      md: "p-5 sm:p-6",
      lg: "p-6 sm:p-8",
    },
  },
  defaultVariants: { variant: "default", padding: "md" },
});

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof surfaceVariants> {}

export const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ className, padding, variant, ...props }, ref) => (
    <div ref={ref} className={cn(surfaceVariants({ padding, variant }), className)} {...props} />
  ),
);

Surface.displayName = "Surface";
