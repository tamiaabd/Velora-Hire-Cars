import * as React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge, Surface } from "../primitives";

export type BookingSectionStatus = "default" | "complete" | "error";

export interface BookingSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  status?: BookingSectionStatus;
  actions?: React.ReactNode;
  compact?: boolean;
  children: React.ReactNode;
}

export const BookingSection = React.forwardRef<HTMLElement, BookingSectionProps>(
  (
    {
      id,
      title,
      description,
      eyebrow,
      status = "default",
      actions,
      compact,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const titleId = `${id}-title`;
    return (
      <section
        ref={ref}
        id={id}
        aria-labelledby={titleId}
        className={cn("scroll-mt-32", className)}
        {...props}
      >
        {compact ? (
          <div className="rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-3 sm:p-4">
            <h2 id={titleId} className="mb-3 text-base font-semibold">{title}</h2>
            {children}
          </div>
        ) : (
        <Surface variant="raised" padding="lg" className={cn(status === "error" && "border-[var(--ds-color-danger)]")}>
          <header className="mb-6 flex flex-col gap-4 border-b border-[var(--ds-color-border)] pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {eyebrow ? (
                  <p className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-accent)]">
                    {eyebrow}
                  </p>
                ) : null}
                {status === "complete" ? (
                  <Badge tone="success">
                    <CheckCircle2 aria-hidden className="h-3.5 w-3.5" /> Complete
                  </Badge>
                ) : null}
                {status === "error" ? (
                  <Badge tone="danger">
                    <AlertCircle aria-hidden className="h-3.5 w-3.5" /> Needs attention
                  </Badge>
                ) : null}
              </div>
              <h2
                id={titleId}
                className={cn(
                  "font-[family-name:var(--ds-font-display)] text-2xl font-medium leading-[var(--ds-leading-heading)] text-[var(--ds-color-foreground)] sm:text-3xl",
                  eyebrow && "mt-2",
                )}
              >
                {title}
              </h2>
              {description ? (
                <div className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ds-color-foreground-muted)] sm:text-base">
                  {description}
                </div>
              ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </header>
          {children}
        </Surface>
        )}
      </section>
    );
  },
);

BookingSection.displayName = "BookingSection";
