"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function InlineFieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm font-medium text-[var(--ds-color-danger)]">
      {message}
    </p>
  );
}

export function NumberChoiceGrid<T extends number>({
  label,
  values,
  selected,
  onSelect,
}: {
  label: string;
  values: readonly T[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {values.map((value) => {
        const active = selected === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(value)}
            className={cn(
              "relative min-h-11 rounded-[var(--ds-radius-md)] border px-2 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-[var(--ds-motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]",
              active
                ? "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]"
                : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] text-[var(--ds-color-foreground)] hover:border-[var(--ds-color-border-strong)] hover:bg-[var(--ds-color-surface-interactive)]",
            )}
          >
            {value}
            {active && (
              <Check className="absolute right-1.5 top-1.5 h-3 w-3 text-[var(--ds-color-accent)]" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-[var(--ds-color-foreground)]">
      {children}
    </label>
  );
}

export function FieldDescription({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
      {children}
    </p>
  );
}
