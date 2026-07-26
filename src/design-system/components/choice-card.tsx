"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChoiceCardProps {
  selected?: boolean;
  disabled?: boolean;
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  icon?: React.ReactNode;
  onSelect?: () => void;
  name?: string;
  value?: string;
  type?: "radio" | "checkbox" | "button";
  className?: string;
  children?: React.ReactNode;
  id?: string;
  invalid?: boolean;
}

function ChoiceCardBody({
  title,
  description,
  meta,
  icon,
  selected,
  children,
}: Pick<ChoiceCardProps, "title" | "description" | "meta" | "icon" | "selected" | "children">) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--ds-radius-md)] bg-[var(--ds-color-surface-interactive)] text-[var(--ds-color-foreground-muted)] transition-colors",
          selected && "bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-accent)]",
        )}
      >
        {icon ?? <span className="h-2 w-2 rounded-full bg-current" />}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="flex items-start justify-between gap-3">
          <span className="font-semibold leading-5 text-[var(--ds-color-foreground)]">{title}</span>
          {meta ? (
            <span data-tabular className="shrink-0 text-sm font-semibold text-[var(--ds-color-foreground)]">
              {meta}
            </span>
          ) : null}
        </span>
        {description ? (
          <span className="mt-1 block text-sm leading-5 text-[var(--ds-color-foreground-muted)]">
            {description}
          </span>
        ) : null}
        {children ? <span className="mt-3 block">{children}</span> : null}
      </span>
      <span
        aria-hidden
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--ds-color-border-strong)] text-transparent transition-colors",
          selected && "border-[var(--ds-color-brand)] bg-[var(--ds-color-brand)] text-[var(--ds-color-on-brand)]",
        )}
      >
        <Check className="h-3 w-3" />
      </span>
    </>
  );
}

const cardClasses = (selected?: boolean, invalid?: boolean) =>
  cn(
    "flex w-full items-start gap-3 rounded-[var(--ds-radius-lg)] border bg-[var(--ds-color-surface)] p-4 text-left shadow-[var(--ds-shadow-sm)] outline-none transition-[background-color,border-color,box-shadow,transform] duration-[var(--ds-motion-standard)] hover:border-[var(--ds-color-border-strong)] hover:bg-[var(--ds-color-surface-interactive)] focus-visible:shadow-[var(--ds-shadow-focus)] disabled:cursor-not-allowed disabled:border-[var(--ds-color-border)] disabled:bg-[var(--ds-color-disabled)] disabled:opacity-70",
    selected && "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)]",
    invalid && "border-[var(--ds-color-danger)]",
  );

export function ChoiceCard({
  selected = false,
  disabled = false,
  type = "button",
  name,
  value,
  onSelect,
  className,
  id,
  invalid,
  ...bodyProps
}: ChoiceCardProps) {
  if (type !== "button" && name && value) {
    return (
      <label className={cn("block", disabled && "cursor-not-allowed", className)}>
        <input
          id={id}
          type={type}
          name={name}
          value={value}
          checked={selected}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={onSelect}
          className="ds-sr-only peer"
        />
        <span className={cn(cardClasses(selected, invalid), "peer-focus-visible:shadow-[var(--ds-shadow-focus)]")}>
          <ChoiceCardBody selected={selected} {...bodyProps} />
        </span>
      </label>
    );
  }

  return (
    <button
      id={id}
      type="button"
      role={type === "radio" ? "radio" : undefined}
      aria-checked={type === "radio" ? selected : undefined}
      aria-pressed={type === "button" ? selected : undefined}
      aria-invalid={invalid || undefined}
      disabled={disabled}
      onClick={onSelect}
      className={cn(cardClasses(selected, invalid), className)}
    >
      <ChoiceCardBody selected={selected} {...bodyProps} />
    </button>
  );
}
