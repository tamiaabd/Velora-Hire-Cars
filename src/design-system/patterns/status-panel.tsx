import * as React from "react";
import { AlertCircle, CheckCircle2, Clock3, Info, LoaderCircle } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Surface } from "../primitives";

const statusVariants = cva("border-l-4", {
  variants: {
    tone: {
      info: "border-l-[var(--ds-color-accent)]",
      success: "border-l-[var(--ds-color-success)]",
      warning: "border-l-[var(--ds-color-warning)]",
      danger: "border-l-[var(--ds-color-danger)]",
      pending: "border-l-[var(--ds-color-accent)]",
    },
  },
  defaultVariants: { tone: "info" },
});

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: Clock3,
  danger: AlertCircle,
  pending: LoaderCircle,
};

export interface StatusPanelProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof statusVariants> {
  title: React.ReactNode;
  description?: React.ReactNode;
  details?: readonly { label: React.ReactNode; value: React.ReactNode }[];
  actions?: React.ReactNode;
  live?: "polite" | "assertive" | "off";
}

export function StatusPanel({
  title,
  description,
  details = [],
  actions,
  tone = "info",
  live = "polite",
  className,
  ...props
}: StatusPanelProps) {
  const StatusIcon = icons[tone ?? "info"];
  return (
    <Surface
      variant="raised"
      padding="lg"
      className={cn(statusVariants({ tone }), className)}
      role="status"
      aria-live={live}
      aria-atomic={live === "assertive" || undefined}
      {...props}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--ds-color-surface-interactive)] text-[var(--ds-color-accent)]">
          <StatusIcon
            aria-hidden
            className={cn("h-5 w-5", tone === "pending" && "animate-spin motion-reduce:animate-none")}
          />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-[family-name:var(--ds-font-display)] text-2xl font-medium leading-[var(--ds-leading-heading)] text-[var(--ds-color-foreground)]">
            {title}
          </h2>
          {description ? (
            <div className="mt-2 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
              {description}
            </div>
          ) : null}
          {details.length ? (
            <dl className="mt-5 grid gap-3 border-t border-[var(--ds-color-border)] pt-5 sm:grid-cols-2">
              {details.map((detail, index) => (
                <div key={index}>
                  <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ds-color-foreground-muted)]">
                    {detail.label}
                  </dt>
                  <dd data-tabular className="mt-1 font-semibold text-[var(--ds-color-foreground)]">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {actions ? <div className="mt-6 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
      </div>
    </Surface>
  );
}
