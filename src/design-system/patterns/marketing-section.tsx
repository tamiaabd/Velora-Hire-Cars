import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../components";

const sectionVariants = cva("relative py-[var(--ds-section-space)]", {
  variants: {
    tone: {
      default: "bg-[var(--ds-color-canvas)]",
      subtle: "bg-[var(--ds-color-canvas-subtle)]",
      contrast: "bg-[var(--ds-color-surface-contrast)] text-[var(--ds-color-foreground-inverse)]",
    },
  },
  defaultVariants: { tone: "default" },
});

export interface MarketingSectionProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title">,
    VariantProps<typeof sectionVariants> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  align?: "start" | "center";
  contentClassName?: string;
}

export function MarketingSection({
  eyebrow,
  title,
  description,
  align = "start",
  tone,
  children,
  className,
  contentClassName,
  ...props
}: MarketingSectionProps) {
  return (
    <section className={cn(sectionVariants({ tone }), className)} {...props}>
      <div className={cn("mx-auto max-w-[var(--ds-container)] px-[var(--ds-gutter)]", contentClassName)}>
        {title ? (
          <SectionHeading eyebrow={eyebrow} title={title} description={description} align={align} />
        ) : null}
        <div className={cn(title && "mt-10 sm:mt-14")}>{children}</div>
      </div>
    </section>
  );
}
