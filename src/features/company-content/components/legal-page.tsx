import { BookOpenText, Phone } from "lucide-react";
import { businessInfo, legalLinks } from "@/features/company-content/business-info";
import { ContactActions } from "@/features/company-content/components/contact-actions";
import { CookieSettingsButton } from "@/app/cookie-settings-button";
import { PublicHeader } from "@/design-system/patterns/public-header";
import { PublicFooter } from "@/design-system/patterns/public-footer";
import { Surface } from "@/design-system/primitives/surface";
import { ButtonLink, PublicLink } from "@/design-system/primitives";

interface LegalPageProps {
  title: string;
  eyebrow: string;
  updated?: string;
  children: React.ReactNode;
}

const publicNavigation = [
  { label: "Home", href: "/" },
  { label: "Fleet", href: "/fleet" },
  { label: "Services", href: "/#services" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Contact", href: "/contact-us" },
] as const;

export function LegalPage({ title, eyebrow, updated, children }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-[var(--ds-color-canvas)] text-[var(--ds-color-foreground)]">
      <a className="ds-skip-link" href="#main-content">Skip to main content</a>
      <PublicHeader
        brandName="Velora"
        brandTagline="Hire Cars"
        navigation={publicNavigation}
        phone={businessInfo.phoneDisplay}
        phoneLabel="Call"
      />

      <main id="main-content" tabIndex={-1} className="mx-auto grid max-w-6xl gap-7 px-4 py-10 outline-none sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <Surface variant="raised" padding="lg" className="min-w-0">
          <article>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ds-color-accent)]">{eyebrow}</p>
            <h1 className="mt-4 font-[family-name:var(--ds-font-display)] text-4xl leading-tight text-[var(--ds-color-foreground)] sm:text-5xl">{title}</h1>
            {updated && <p className="mt-3 text-sm text-[var(--ds-color-foreground-muted)]">Last updated: {updated}</p>}
            <div className="legal-copy mt-8 space-y-8 text-[var(--ds-color-foreground-muted)]">{children}</div>
          </article>
        </Surface>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Surface padding="md">
            <h2 className="flex items-center gap-2 font-semibold text-[var(--ds-color-foreground)]">
              <BookOpenText className="h-4 w-4 text-[var(--ds-color-accent)]" aria-hidden="true" /> Information
            </h2>
            <nav className="mt-3 grid" aria-label="Information pages">
              {legalLinks.map((link) => (
                <PublicLink key={link.href} href={link.href} variant="subtle" className="text-sm">{link.label}</PublicLink>
              ))}
            </nav>
          </Surface>

          <Surface padding="md">
            <h2 className="font-semibold text-[var(--ds-color-foreground)]">Booking and support</h2>
            <dl className="mt-3 space-y-3 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
              <div><dt className="text-xs font-semibold uppercase tracking-[0.1em]">Service area</dt><dd>{businessInfo.serviceArea}</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-[0.1em]">BSP licence</dt><dd>{businessInfo.bspLicenceNumber}</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-[0.1em]">Operator</dt><dd>{businessInfo.operator}</dd></div>
            </dl>
            <div className="mt-4"><ContactActions /></div>
            <CookieSettingsButton className="mt-4 text-sm font-semibold text-[var(--ds-color-accent)]" />
          </Surface>
        </aside>
      </main>

      <PublicFooter
        brandName="Velora"
        description="Licensed Sydney chauffeur booking and dispatch information."
        navigation={publicNavigation}
        contactLinks={[
          { label: businessInfo.phoneDisplay, href: `tel:${businessInfo.phone}` },
          { label: businessInfo.email, href: `mailto:${businessInfo.email}` },
          { label: "Contact and support", href: "/contact-us" },
        ]}
        legalLinks={legalLinks.map((item) => ({ label: item.label, href: item.href }))}
        facts={[
          { label: "Service area", value: businessInfo.serviceArea },
          { label: "BSP licence", value: businessInfo.bspLicenceNumber },
          { label: "Operator", value: businessInfo.operator },
        ]}
        actions={
          <ButtonLink href={`tel:${businessInfo.phone}`} variant="outline">
            <Phone className="h-4 w-4" aria-hidden="true" /> Call {businessInfo.phoneDisplay}
          </ButtonLink>
        }
      />
    </div>
  );
}
