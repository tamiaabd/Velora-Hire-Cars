import * as React from "react";
import { cn } from "@/lib/utils";

export interface RouteLineProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  state?: "idle" | "calculating" | "ready" | "error";
  stops?: number;
  animated?: boolean;
}

export function RouteLine({
  orientation = "vertical",
  state = "idle",
  stops = 0,
  animated = true,
  className,
  ...props
}: RouteLineProps) {
  const horizontal = orientation === "horizontal";
  return (
    <div
      aria-hidden
      className={cn(
        "relative shrink-0",
        horizontal ? "h-4 min-w-24 flex-1" : "min-h-24 w-4",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "absolute rounded-full bg-[var(--ds-color-border-strong)]",
          horizontal ? "left-2 right-2 top-1/2 h-px -translate-y-1/2" : "bottom-2 left-1/2 top-2 w-px -translate-x-1/2",
        )}
      />
      <span
        className={cn(
          "absolute origin-top-left rounded-full bg-[var(--ds-color-accent)] transition-transform duration-[var(--ds-motion-deliberate)] ease-[var(--ds-ease-enter)] motion-reduce:transition-none",
          horizontal
            ? "left-2 right-2 top-1/2 h-0.5 -translate-y-1/2 origin-left"
            : "bottom-2 left-1/2 top-2 w-0.5 -translate-x-1/2 origin-top",
          state === "idle" || state === "error"
            ? horizontal
              ? "scale-x-0"
              : "scale-y-0"
            : horizontal
              ? "scale-x-100"
              : "scale-y-100",
          animated && state === "calculating" && "opacity-60",
        )}
      />
      {[0, ...Array.from({ length: stops }, (_, index) => index + 1), stops + 1].map((stop, index, all) => {
        const offset = all.length === 1 ? 0 : (index / (all.length - 1)) * 100;
        const terminal = index === 0 || index === all.length - 1;
        return (
          <span
            key={stop}
            className={cn(
              "absolute z-[1] rounded-full border-2 bg-[var(--ds-color-surface-raised)]",
              terminal
                ? "h-3 w-3 border-[var(--ds-color-accent)]"
                : "h-2 w-2 border-[var(--ds-color-border-strong)]",
              state === "error" && "border-[var(--ds-color-danger)]",
            )}
            style={
              horizontal
                ? { left: `${offset}%`, top: "50%", transform: "translate(-50%, -50%)" }
                : { top: `${offset}%`, left: "50%", transform: "translate(-50%, -50%)" }
            }
          />
        );
      })}
    </div>
  );
}
