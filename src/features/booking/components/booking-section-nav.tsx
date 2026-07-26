"use client";

import { Check, Circle, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import {
  BOOKING_SECTION_IDS,
  type BookingSectionId,
} from "@/features/booking/domain/booking-validation";
import { cn } from "@/lib/utils";

const labels: Record<BookingSectionId, string> = {
  journey: "Journey",
  "date-time": "Date & time",
  requirements: "Requirements",
  "vehicle-fare": "Vehicle & fare",
  contact: "Contact",
  instructions: "Instructions",
  payment: "Payment",
  consent: "Confirm",
};

function scrollToSection(section: BookingSectionId) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(section)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

export function BookingSectionNav({
  completion,
  attempted,
}: {
  completion: Record<BookingSectionId, boolean>;
  attempted: boolean;
}) {
  const [active, setActive] = useState<BookingSectionId>("journey");

  useEffect(() => {
    const sections = BOOKING_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (element): element is HTMLElement => Boolean(element),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        const next = visible[0]?.target.id as BookingSectionId | undefined;
        if (next) setActive(next);
      },
      { rootMargin: "-18% 0px -66% 0px", threshold: [0, 0.1] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Booking sections" className="sticky top-[4.5rem] z-[var(--ds-z-sticky)] rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)]/95 p-2 shadow-[var(--ds-shadow-sm)] backdrop-blur">
      <label className="sr-only" htmlFor="booking-section-select">Go to booking section</label>
      <select
        id="booking-section-select"
        value={active}
        onChange={(event) => scrollToSection(event.target.value as BookingSectionId)}
        className="h-11 w-full rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] px-3 text-sm font-semibold text-[var(--ds-color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-focus)] md:hidden"
      >
        {BOOKING_SECTION_IDS.map((section) => (
          <option key={section} value={section}>
            {labels[section]}{completion[section] ? " — complete" : attempted ? " — needs attention" : ""}
          </option>
        ))}
      </select>

      <ol className="hidden grid-cols-8 gap-1 md:grid">
        {BOOKING_SECTION_IDS.map((section) => {
          const complete = completion[section];
          const hasError = attempted && !complete;
          const current = active === section;
          return (
            <li key={section}>
              <button
                type="button"
                onClick={() => scrollToSection(section)}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-[var(--ds-radius-md)] px-1 text-center text-[11px] font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-focus)]",
                  current
                    ? "bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]"
                    : "text-[var(--ds-color-foreground-muted)] hover:bg-[var(--ds-color-surface-interactive)]",
                )}
              >
                {complete ? (
                  <Check className="h-3.5 w-3.5 text-[var(--ds-color-success)]" aria-hidden="true" />
                ) : hasError ? (
                  <CircleAlert className="h-3.5 w-3.5 text-[var(--ds-color-danger)]" aria-hidden="true" />
                ) : (
                  <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {labels[section]}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
