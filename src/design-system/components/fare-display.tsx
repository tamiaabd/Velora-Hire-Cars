import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "../primitives";

export interface FareDisplayProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
  value?: React.ReactNode;
  currency?: string;
  state?: "empty" | "calculating" | "estimate" | "confirmed" | "unavailable";
  detail?: React.ReactNode;
  live?: boolean;
}

export function FareDisplay({
  label = "Fare",
  value,
  currency = "AUD",
  state = "empty",
  detail,
  live = true,
  className,
  ...props
}: FareDisplayProps) {
  const badge =
    state === "estimate" ? (
      <Badge tone="accent">Estimate</Badge>
    ) : state === "confirmed" ? (
      <Badge tone="success">Confirmed</Badge>
    ) : null;

  return (
    <div
      className={cn("grid gap-2", className)}
      aria-live={live ? "polite" : undefined}
      aria-atomic={live || undefined}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-[var(--ds-color-foreground-muted)]">{label}</span>
        {badge}
      </div>
      {state === "calculating" ? (
        <div className="flex min-h-10 items-center gap-2 text-sm text-[var(--ds-color-foreground-muted)]">
          <LoaderCircle aria-hidden className="h-4 w-4 animate-spin motion-reduce:animate-none" />
          Calculating estimate…
        </div>
      ) : state === "unavailable" ? (
        <p className="font-semibold text-[var(--ds-color-warning)]">Estimate unavailable</p>
      ) : state === "empty" || value == null ? (
        <p className="text-sm text-[var(--ds-color-foreground-muted)]">Add a valid journey to see an estimate.</p>
      ) : (
        <div className="flex items-baseline gap-2">
          <span
            data-tabular
            className="font-[family-name:var(--ds-font-display)] text-4xl font-medium leading-none text-[var(--ds-color-foreground)] transition-opacity duration-[var(--ds-motion-standard)]"
          >
            {value}
          </span>
          <span className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-foreground-muted)]">
            {currency}
          </span>
        </div>
      )}
      {detail ? <div className="text-xs leading-5 text-[var(--ds-color-foreground-muted)]">{detail}</div> : null}
    </div>
  );
}
