"use client";

import * as React from "react";
import { LocateFixed, LoaderCircle, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FieldMessage, IconButton, Input, Label } from "../primitives";

export interface LocationSuggestion {
  id: string;
  primary: string;
  secondary?: string;
}

export interface LocationFieldProps {
  id: string;
  label: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  onUseCurrentLocation?: () => void;
  currentLocationLoading?: boolean;
  suggestions?: readonly LocationSuggestion[];
  onSuggestionSelect?: (suggestion: LocationSuggestion) => void;
  suggestionsLoading?: boolean;
  suggestionStatus?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  className?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
}

export function LocationField({
  id,
  label,
  value,
  onChange,
  onClear,
  onUseCurrentLocation,
  currentLocationLoading = false,
  suggestions = [],
  onSuggestionSelect,
  suggestionsLoading = false,
  suggestionStatus,
  description,
  error,
  required,
  disabled,
  placeholder,
  autoComplete = "street-address",
  inputRef,
  className,
  onFocus,
  onBlur,
}: LocationFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const listboxId = `${id}-suggestions`;

  return (
    <div className={cn("relative grid gap-2", className)}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <div className="relative">
        <MapPin
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--ds-color-foreground-muted)]"
        />
        <Input
          ref={inputRef}
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          invalid={Boolean(error)}
          aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
          aria-controls={suggestions.length ? listboxId : undefined}
          aria-autocomplete={suggestions.length ? "list" : undefined}
          className="pl-10 pr-20"
        />
        <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
          {value && onClear ? (
            <IconButton
              type="button"
              label={`Clear ${typeof label === "string" ? label : "location"}`}
              icon={X}
              size="sm"
              variant="ghost"
              onClick={onClear}
              className="h-9 w-9"
            />
          ) : null}
          {onUseCurrentLocation ? (
            <IconButton
              type="button"
              label="Use current location"
              icon={currentLocationLoading ? LoaderCircle : LocateFixed}
              size="sm"
              variant="ghost"
              disabled={disabled || currentLocationLoading}
              onClick={onUseCurrentLocation}
              className={cn("h-9 w-9", currentLocationLoading && "animate-spin motion-reduce:animate-none")}
            />
          ) : null}
        </div>
      </div>
      {description ? (
        <FieldMessage id={descriptionId}>{description}</FieldMessage>
      ) : null}
      {error ? (
        <FieldMessage id={errorId} tone="error" showIcon>
          {error}
        </FieldMessage>
      ) : null}
      {suggestions.length || suggestionsLoading || suggestionStatus ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Location suggestions"
          className="absolute left-0 right-0 top-full z-[var(--ds-z-popover)] mt-2 max-h-72 overflow-y-auto rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-raised)] p-1 shadow-[var(--ds-shadow-lg)]"
        >
          {suggestionsLoading ? (
            <div className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--ds-color-foreground-muted)]">
              <LoaderCircle aria-hidden className="h-4 w-4 animate-spin motion-reduce:animate-none" />
              Finding locations…
            </div>
          ) : null}
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              type="button"
              role="option"
              aria-selected="false"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSuggestionSelect?.(suggestion)}
              className="flex min-h-[var(--ds-touch-target)] w-full items-start gap-3 rounded-[var(--ds-radius-sm)] px-3 py-2 text-left outline-none hover:bg-[var(--ds-color-surface-interactive)] focus-visible:shadow-[var(--ds-shadow-focus)]"
            >
              <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ds-color-accent)]" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--ds-color-foreground)]">
                  {suggestion.primary}
                </span>
                {suggestion.secondary ? (
                  <span className="mt-0.5 block text-xs text-[var(--ds-color-foreground-muted)]">
                    {suggestion.secondary}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
          {suggestionStatus ? (
            <div className="px-3 py-2 text-sm text-[var(--ds-color-foreground-muted)]">
              {suggestionStatus}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
