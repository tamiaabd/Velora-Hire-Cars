import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ButtonLink, Surface } from "../primitives";

export interface FinalCtaAction {
  label: string;
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export interface FinalCtaProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  primary: FinalCtaAction;
  secondary?: FinalCtaAction;
}

export function FinalCta({
  eyebrow,
  title,
  description,
  primary,
  secondary,
  className,
  ...props
}: FinalCtaProps) {
  return (
    <Surface
      variant="contrast"
      padding="lg"
      className={cn("relative overflow-hidden sm:p-10 lg:p-14", className)}
      {...props}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-20 bottom-0 h-48 w-80 rounded-[50%] bg-[var(--ds-color-horizon)] blur-3xl"
      />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-3xl">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] opacity-70">
              {eyebrow}
            </p>
          ) : null}
          <h2 className={cn("font-[family-name:var(--ds-font-display)] text-[var(--ds-text-3xl)] font-medium leading-[var(--ds-leading-heading)]", eyebrow && "mt-3")}>
            {title}
          </h2>
          {description ? <div className="mt-4 max-w-2xl text-base leading-7 opacity-75">{description}</div> : null}
        </div>
        <div className="flex flex-wrap gap-3">
          {secondary ? (
            <ButtonLink
              href={secondary.href}
              variant="outline"
              size="lg"
              onClick={secondary.onClick}
              className="border-current text-current hover:bg-white/10"
            >
              {secondary.label}
            </ButtonLink>
          ) : null}
          <ButtonLink href={primary.href} variant="primary" size="lg" onClick={primary.onClick}>
            {primary.label}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
    </Surface>
  );
}
