import * as React from "react";
import { CalendarDays, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FieldMessage, Input, Label } from "../primitives";

export interface DateTimeFieldProps {
  id: string;
  label: React.ReactNode;
  dateValue: string;
  timeValue: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
  minDate?: string;
  maxDate?: string;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function DateTimeField({
  id,
  label,
  dateValue,
  timeValue,
  onDateChange,
  onTimeChange,
  minDate,
  maxDate,
  description,
  error,
  required,
  disabled,
  className,
}: DateTimeFieldProps) {
  const messageId = error ? `${id}-error` : description ? `${id}-description` : undefined;
  return (
    <fieldset className={cn("grid gap-2", className)}>
      <Label asChild required={required}>
        <legend>{label}</legend>
      </Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <CalendarDays aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ds-color-foreground-muted)]" />
          <Input
            id={`${id}-date`}
            type="date"
            value={dateValue}
            onChange={(event) => onDateChange(event.target.value)}
            min={minDate}
            max={maxDate}
            required={required}
            disabled={disabled}
            invalid={Boolean(error)}
            aria-describedby={messageId}
            aria-label="Date"
            className="pl-10"
          />
        </div>
        <div className="relative">
          <Clock3 aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ds-color-foreground-muted)]" />
          <Input
            id={`${id}-time`}
            type="time"
            value={timeValue}
            onChange={(event) => onTimeChange(event.target.value)}
            required={required}
            disabled={disabled}
            invalid={Boolean(error)}
            aria-describedby={messageId}
            aria-label="Time"
            className="pl-10"
          />
        </div>
      </div>
      {error ? (
        <FieldMessage id={messageId} tone="error" showIcon>
          {error}
        </FieldMessage>
      ) : description ? (
        <FieldMessage id={messageId}>{description}</FieldMessage>
      ) : null}
    </fieldset>
  );
}
