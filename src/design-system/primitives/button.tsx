import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex min-w-0 items-center justify-center gap-2 whitespace-nowrap border border-transparent font-semibold leading-none transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--ds-motion-fast)] ease-[var(--ds-ease-standard)] focus-visible:outline-none focus-visible:shadow-[var(--ds-shadow-focus)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[var(--ds-color-disabled)] disabled:text-[var(--ds-color-disabled-foreground)] disabled:shadow-none aria-busy:cursor-wait motion-reduce:transition-none",
  {
    variants: {
      variant: {
        // Primary = champagne-gold CTA surface with dark graphite TEXT (never
        // white/ivory — gold/white fails AA). Passes AA in both themes.
        primary:
          "bg-[var(--ds-color-gold)] text-[var(--ds-color-midnight)] shadow-[var(--ds-shadow-sm)] hover:bg-[var(--ds-color-gold-hover)] active:translate-y-px",
        // Secondary = dark ink (light) / platinum surface (dark) — restrained.
        secondary:
          "bg-[var(--ds-color-brand)] text-[var(--ds-color-on-brand)] shadow-[var(--ds-shadow-sm)] hover:bg-[var(--ds-color-brand-hover)] active:translate-y-px",
        outline:
          "border-[var(--ds-color-border-strong)] bg-transparent text-[var(--ds-color-foreground)] hover:border-[var(--ds-color-gold)] hover:bg-[var(--ds-color-surface-interactive)]",
        ghost:
          "bg-transparent text-[var(--ds-color-foreground)] hover:bg-[var(--ds-color-surface-interactive)]",
        quiet:
          "bg-[var(--ds-color-surface-interactive)] text-[var(--ds-color-foreground)] hover:bg-[var(--ds-color-gold-soft)]",
        surface:
          "border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface)] text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-sm)] hover:border-[var(--ds-color-gold)] hover:bg-[var(--ds-color-surface-raised)]",
        danger:
          "bg-[var(--ds-color-danger)] text-[var(--ds-color-on-brand)] hover:bg-[var(--ds-color-danger-hover)] active:translate-y-px",
      },
      size: {
        sm: "min-h-[var(--ds-control-sm)] px-3 text-sm",
        md: "min-h-[var(--ds-control-md)] px-4 text-sm",
        lg: "min-h-[var(--ds-control-lg)] px-5 text-base",
        icon: "h-[var(--ds-touch-target)] w-[var(--ds-touch-target)] shrink-0 p-0",
      },
      shape: {
        default: "rounded-[var(--ds-radius-md)]",
        pill: "rounded-[var(--ds-radius-full)]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      shape: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  loadingLabel?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      disabled,
      loading = false,
      loadingLabel = "Working…",
      type = "button",
      variant,
      size,
      shape,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <LoaderCircle aria-hidden className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : null}
      {loading ? <span>{loadingLabel}</span> : children}
    </button>
  ),
);

Button.displayName = "Button";

// Kept here as a convenience export because callers commonly import action
// primitives from this module. The implementation lives with link semantics.
export { ButtonLink } from "./link";
export type { ButtonLinkProps } from "./link";
