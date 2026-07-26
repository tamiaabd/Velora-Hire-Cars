"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormErrorSummaryIssue {
  code?: string;
  targetId: string;
  message: string;
}

export interface FormErrorSummaryProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  issues: readonly FormErrorSummaryIssue[];
  onIssueClick?: (issue: FormErrorSummaryIssue) => void;
}

export const FormErrorSummary = React.forwardRef<HTMLElement, FormErrorSummaryProps>(
  (
    {
      title = "Check the highlighted details",
      description,
      issues,
      onIssueClick,
      className,
      ...props
    },
    ref,
  ) => {
    if (issues.length === 0) return null;

    const handleIssueClick = (
      event: React.MouseEvent<HTMLAnchorElement>,
      issue: FormErrorSummaryIssue,
    ) => {
      onIssueClick?.(issue);
      if (onIssueClick) return;

      const target = document.getElementById(issue.targetId);
      if (!target) return;
      event.preventDefault();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      target.focus({ preventScroll: true });
    };

    return (
      <section
        ref={ref}
        tabIndex={-1}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className={cn(
          "rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-danger)] bg-[var(--ds-color-danger-soft)] p-4 text-[var(--ds-color-danger)] outline-none focus-visible:shadow-[var(--ds-shadow-focus)] sm:p-5",
          className,
        )}
        {...props}
      >
        <div className="flex items-start gap-3">
          <AlertCircle aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="min-w-0">
            <h2 className="font-semibold leading-6">{title}</h2>
            {description ? <p className="mt-1 text-sm leading-6">{description}</p> : null}
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {issues.map((issue, index) => (
                <li key={issue.code ?? `${issue.targetId}-${index}`}>
                  <a
                    href={`#${issue.targetId}`}
                    onClick={(event) => handleIssueClick(event, issue)}
                    className="inline-flex min-h-8 items-center rounded-[var(--ds-radius-sm)] font-semibold underline underline-offset-4 outline-none hover:no-underline focus-visible:shadow-[var(--ds-shadow-focus)]"
                  >
                    {issue.message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  },
);

FormErrorSummary.displayName = "FormErrorSummary";
