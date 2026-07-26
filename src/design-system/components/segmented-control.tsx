"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly SegmentedControlOption<T>[];
  label: string;
  className?: string;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  options,
  label,
  className,
  disabled = false,
  size = "md",
}: SegmentedControlProps<T>) {
  const itemRefs = React.useRef(new Map<T, HTMLButtonElement>());
  const enabledOptions = options.filter((option) => !disabled && !option.disabled);
  const selectedOptionIsEnabled = enabledOptions.some((option) => option.value === value);
  const tabbableValue = selectedOptionIsEnabled ? value : enabledOptions[0]?.value;

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, optionValue: T) {
    if (disabled || enabledOptions.length === 0) return;

    const currentIndex = enabledOptions.findIndex((option) => option.value === optionValue);
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % enabledOptions.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + enabledOptions.length) % enabledOptions.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = enabledOptions.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();

    const nextOption = enabledOptions[nextIndex];
    onValueChange(nextOption.value);
    itemRefs.current.get(nextOption.value)?.focus();
  }

  return (
    <div
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn(
        "inline-flex max-w-full items-stretch gap-1 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-interactive)] p-1",
        className,
      )}
      role="radiogroup"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              if (node) itemRefs.current.set(option.value, node);
              else itemRefs.current.delete(option.value);
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled || option.disabled}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, option.value)}
            tabIndex={option.value === tabbableValue ? 0 : -1}
            className={cn(
              "inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-[calc(var(--ds-radius-md)-2px)] px-3 text-sm font-semibold outline-none transition-[background-color,color,box-shadow] duration-[var(--ds-motion-fast)] focus-visible:shadow-[var(--ds-shadow-focus)] disabled:cursor-not-allowed disabled:text-[var(--ds-color-disabled-foreground)]",
              size === "sm"
                ? "min-h-[var(--ds-control-sm)]"
                : "min-h-[var(--ds-touch-target)]",
              selected
                ? "bg-[var(--ds-color-surface-raised)] text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-sm)]"
                : "text-[var(--ds-color-foreground-muted)] hover:text-[var(--ds-color-foreground)]",
            )}
          >
            {option.icon}
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
