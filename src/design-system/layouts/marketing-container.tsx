import * as React from "react";
import { cn } from "@/lib/utils";

export interface MarketingContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "default" | "copy" | "wide";
}

export function MarketingContainer({
  size = "default",
  className,
  ...props
}: MarketingContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-[var(--ds-gutter)]",
        size === "default" && "max-w-[var(--ds-container)]",
        size === "copy" && "max-w-[var(--ds-container-copy)]",
        size === "wide" && "max-w-[90rem]",
        className,
      )}
      {...props}
    />
  );
}
