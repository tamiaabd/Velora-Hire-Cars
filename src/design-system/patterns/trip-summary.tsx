import * as React from "react";
import { cn } from "@/lib/utils";
import { Divider, Surface } from "../primitives";
import { FareDisplay, type FareDisplayProps } from "../components";
import { RoutePreview, type RoutePreviewProps } from "./route-preview";

export interface TripSummaryItem {
  id: string;
  label: React.ReactNode;
  value: React.ReactNode;
  emphasis?: boolean;
}

export interface TripSummaryProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  route: RoutePreviewProps;
  items?: readonly TripSummaryItem[];
  fare?: FareDisplayProps;
  notices?: React.ReactNode;
  actions?: React.ReactNode;
  sticky?: boolean;
}

export function TripSummary({
  title = "Your journey",
  route,
  items = [],
  fare,
  notices,
  actions,
  sticky = true,
  className,
  ...props
}: TripSummaryProps) {
  return (
    <aside
      aria-labelledby="trip-summary-title"
      className={cn(sticky && "lg:sticky lg:top-24 lg:self-start", className)}
      {...props}
    >
      <Surface variant="raised" padding="lg">
        <h2
          id="trip-summary-title"
          className="font-[family-name:var(--ds-font-display)] text-2xl font-medium text-[var(--ds-color-foreground)]"
        >
          {title}
        </h2>
        <RoutePreview {...route} className={cn("mt-6", route.className)} />
        {items.length ? (
          <>
            <Divider className="my-5" />
            <dl className="grid gap-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-baseline justify-between gap-4 text-sm">
                  <dt className="text-[var(--ds-color-foreground-muted)]">{item.label}</dt>
                  <dd
                    className={cn(
                      "text-right text-[var(--ds-color-foreground)]",
                      item.emphasis && "font-semibold",
                    )}
                  >
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
        {fare ? (
          <>
            <Divider className="my-5" />
            <FareDisplay {...fare} />
          </>
        ) : null}
        {notices ? <div className="mt-5">{notices}</div> : null}
        {actions ? <div className="mt-5 grid gap-3">{actions}</div> : null}
      </Surface>
    </aside>
  );
}
