import * as React from "react";
import { Clock3, MapPin, Route } from "lucide-react";
import { cn } from "@/lib/utils";
import { RouteLine } from "../components";

export interface RoutePreviewStop {
  id: string;
  label: React.ReactNode;
}

export interface RoutePreviewProps extends React.HTMLAttributes<HTMLDivElement> {
  origin?: React.ReactNode;
  destination?: React.ReactNode;
  stops?: readonly RoutePreviewStop[];
  state?: "idle" | "calculating" | "ready" | "error";
  distance?: React.ReactNode;
  duration?: React.ReactNode;
  message?: React.ReactNode;
  live?: boolean;
}

export function RoutePreview({
  origin,
  destination,
  stops = [],
  state = "idle",
  distance,
  duration,
  message,
  live = true,
  className,
  ...props
}: RoutePreviewProps) {
  return (
    <div className={cn("grid gap-4", className)} aria-live={live ? "polite" : undefined} {...props}>
      <div className="grid grid-cols-[1rem_minmax(0,1fr)] gap-3">
        <RouteLine state={state} stops={stops.length} className="h-full min-h-28" />
        <div className="grid content-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-foreground-muted)]">
              Pickup
            </p>
            <p className="mt-1 font-semibold leading-5 text-[var(--ds-color-foreground)]">
              {origin ?? "Add pickup"}
            </p>
          </div>
          {stops.map((stop, index) => (
            <div key={stop.id}>
              <p className="text-xs font-semibold text-[var(--ds-color-foreground-muted)]">Stop {index + 1}</p>
              <p className="mt-1 text-sm text-[var(--ds-color-foreground)]">{stop.label}</p>
            </div>
          ))}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-foreground-muted)]">
              Destination
            </p>
            <p className="mt-1 font-semibold leading-5 text-[var(--ds-color-foreground)]">
              {destination ?? "Add destination"}
            </p>
          </div>
        </div>
      </div>
      {distance || duration ? (
        <dl className="flex flex-wrap gap-4 border-t border-[var(--ds-color-border)] pt-4 text-sm">
          {distance ? (
            <div className="flex items-center gap-2">
              <Route aria-hidden className="h-4 w-4 text-[var(--ds-color-accent)]" />
              <dt className="ds-sr-only">Distance</dt>
              <dd data-tabular>{distance}</dd>
            </div>
          ) : null}
          {duration ? (
            <div className="flex items-center gap-2">
              <Clock3 aria-hidden className="h-4 w-4 text-[var(--ds-color-accent)]" />
              <dt className="ds-sr-only">Travel time</dt>
              <dd data-tabular>{duration}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
      {message ? (
        <div className="flex items-start gap-2 text-sm leading-5 text-[var(--ds-color-foreground-muted)]">
          <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}
    </div>
  );
}
