"use client";

/**
 * Public runtime error boundary. Must be a Client Component (Next.js
 * requirement for error.tsx). Imports no server-only modules and performs no
 * server data fetching, so it is compatible with `output: "export"`.
 */
import { useEffect } from "react";
import { AlertTriangle, RotateCw, Phone } from "lucide-react";
import { Button, ButtonLink } from "@/design-system/primitives";
import { businessInfo } from "@/features/company-content/business-info";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the error to the browser console for diagnostics. No telemetry
    // is sent without measurement consent.
    console.error(error);
  }, [error]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center gap-6 px-4 py-16 text-center outline-none sm:px-6"
    >
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--ds-color-danger-soft)] text-[var(--ds-color-danger)]"
        aria-hidden="true"
      >
        <AlertTriangle size={28} strokeWidth={1.8} />
      </span>
      <div className="space-y-3">
        <h1 className="font-[family-name:var(--ds-font-display)] text-3xl font-medium leading-tight sm:text-4xl">
          Something went wrong
        </h1>
        <p className="text-[var(--ds-color-foreground-muted)]">
          We couldn&apos;t load this page. Please try again, or call us to arrange your Sydney chauffeur
          directly.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset} variant="primary">
          <RotateCw aria-hidden="true" size={17} strokeWidth={1.8} />
          Try again
        </Button>
        <ButtonLink href="/" variant="outline">
          Back to home
        </ButtonLink>
        <ButtonLink href={`tel:${businessInfo.phone}`} variant="ghost">
          <Phone aria-hidden="true" size={16} strokeWidth={1.8} />
          {businessInfo.phoneDisplay}
        </ButtonLink>
      </div>
    </main>
  );
}
