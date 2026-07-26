import * as React from "react";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "start" | "center";
  level?: 1 | 2 | 3;
  actions?: React.ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
  level = 2,
  actions,
  className,
  ...props
}: SectionHeadingProps) {
  const Heading = `h${level}` as "h1" | "h2" | "h3";
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-3xl items-center text-center" : "max-w-3xl",
        actions && "sm:flex-row sm:items-end sm:justify-between sm:max-w-none",
        className,
      )}
      {...props}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-accent)]">
            {eyebrow}
          </p>
        ) : null}
        <Heading className="font-[family-name:var(--ds-font-display)] text-[var(--ds-text-3xl)] font-medium leading-[var(--ds-leading-heading)] text-[var(--ds-color-foreground)]">
          {title}
        </Heading>
        {description ? (
          <div className="mt-4 max-w-2xl text-base leading-7 text-[var(--ds-color-foreground-muted)] sm:text-lg">
            {description}
          </div>
        ) : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}
