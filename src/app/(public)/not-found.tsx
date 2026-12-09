import { ArrowLeft, Compass, Phone } from "lucide-react";
import { ButtonLink } from "@/design-system/primitives";
import { businessInfo } from "@/features/company-content/business-info";

/**
 * Public 404. Rendered inside the (public) route group so it inherits the
 * PublicThemeProvider / tokens. No server data fetching — compatible with
 * `output: "export"`.
 */
export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center gap-6 px-4 py-16 text-center outline-none sm:px-6"
    >
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--ds-color-gold-soft)] text-[var(--ds-color-gold)]"
        aria-hidden="true"
      >
        <Compass size={28} strokeWidth={1.8} />
      </span>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[var(--ds-color-accent)]">
          Page not found
        </p>
        <h1 className="font-[family-name:var(--ds-font-display)] text-3xl font-medium leading-tight sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="text-[var(--ds-color-foreground-muted)]">
          The page may have moved or no longer exists. Start a Sydney chauffeur booking, return home, or
          call us for help.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/booking" variant="primary">
          Book a chauffeur
        </ButtonLink>
        <ButtonLink href="/" variant="outline">
          <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.8} />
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
