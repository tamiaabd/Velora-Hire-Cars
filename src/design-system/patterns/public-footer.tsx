import * as React from "react";
import { Cookie } from "lucide-react";
import { cn } from "@/lib/utils";
import { ButtonLink, PublicLink } from "../primitives";
import { BrandLogo } from "../foundations";

export interface PublicFooterLink {
  label: string;
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  external?: boolean;
}

export interface PublicFooterFact {
  label: string;
  value: React.ReactNode;
}

export interface PublicFooterSocial {
  label: string;
  href: string;
  icon: "facebook" | "instagram" | "linkedin" | "youtube";
}

export interface PublicFooterProps extends React.HTMLAttributes<HTMLElement> {
  brandName: string;
  /** Strapline used in the logo's accessible label (the artwork already shows it visually). */
  brandTagline?: string;
  description?: React.ReactNode;
  navigation?: readonly PublicFooterLink[];
  serviceLinks?: readonly PublicFooterLink[];
  fleetLinks?: readonly PublicFooterLink[];
  companyLinks?: readonly PublicFooterLink[];
  supportLinks?: readonly PublicFooterLink[];
  legalLinks?: readonly PublicFooterLink[];
  contactLinks?: readonly PublicFooterLink[];
  facts?: readonly PublicFooterFact[];
  socialLinks?: readonly PublicFooterSocial[];
  /** Render the "We accept" payment badges column. */
  showPayments?: boolean;
  bookingHref?: string;
  bookingLabel?: string;
  onCookieSettings?: () => void;
  actions?: React.ReactNode;
}

type SocialGlyphProps = React.SVGProps<SVGSVGElement>;

function FacebookGlyph(props: SocialGlyphProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.6-.1-1.4-.2-2.2-.2-2.2 0-3.7 1.3-3.7 3.8V11H8v3h2.5v7h3Z" />
    </svg>
  );
}

function InstagramGlyph(props: SocialGlyphProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinGlyph(props: SocialGlyphProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M6.9 8.6H4V20h2.9V8.6ZM5.4 7.3a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM9.5 20h2.9v-5.6c0-1.2.6-2 1.7-2 1 0 1.5.7 1.5 2V20h2.9v-6c0-2.7-1.4-4-3.5-4-1.4 0-2.3.7-2.8 1.6V8.6H9.5V20Z" />
    </svg>
  );
}

function YoutubeGlyph(props: SocialGlyphProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M21 8.2a2.5 2.5 0 0 0-1.7-1.8C17.8 6 12 6 12 6s-5.8 0-7.3.4A2.5 2.5 0 0 0 3 8.2 26 26 0 0 0 2.6 12 26 26 0 0 0 3 15.8a2.5 2.5 0 0 0 1.7 1.8c1.5.4 7.3.4 7.3.4s5.8 0 7.3-.4a2.5 2.5 0 0 0 1.7-1.8A26 26 0 0 0 21.4 12 26 26 0 0 0 21 8.2ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}

const socialIcons = { facebook: FacebookGlyph, instagram: InstagramGlyph, linkedin: LinkedinGlyph, youtube: YoutubeGlyph } as const;

const paymentBadges = ["VISA", "Mastercard", "AMEX", "Apple Pay", "G Pay"] as const;

function FooterLinkList({ links }: { links: readonly PublicFooterLink[] }) {
  return (
    <ul className="mt-4 grid gap-1">
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`}>
          <PublicLink
            href={link.href}
            variant="subtle"
            target={link.external ? "_blank" : undefined}
            onClick={link.onClick}
            className="min-h-0 text-sm font-medium"
          >
            {link.label}
          </PublicLink>
        </li>
      ))}
    </ul>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly PublicFooterLink[] }) {
  if (!links.length) return null;
  return (
    <div>
      <h2 className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-foreground-muted)]">
        {title}
      </h2>
      <FooterLinkList links={links} />
    </div>
  );
}

export function PublicFooter({
  brandName,
  brandTagline = "Hire Cars",
  description,
  navigation = [],
  serviceLinks = [],
  fleetLinks = [],
  companyLinks = [],
  supportLinks = [],
  legalLinks = [],
  contactLinks = [],
  facts = [],
  socialLinks = [],
  showPayments = false,
  bookingHref = "/booking",
  bookingLabel = "Book now",
  onCookieSettings,
  actions,
  className,
  ...props
}: PublicFooterProps) {
  // Fallbacks keep older consumers (legal/booking pages) sensible:
  // COMPANY ← navigation, SUPPORT ← legalLinks when the new props aren't passed.
  const resolvedCompany = companyLinks.length ? companyLinks : navigation;
  const resolvedSupport = supportLinks.length ? supportLinks : legalLinks;

  return (
    <footer
      className={cn(
        "border-t border-[var(--ds-color-border)] bg-[var(--ds-color-canvas-subtle)]",
        className,
      )}
      {...props}
    >
      <div className="mx-auto max-w-[var(--ds-container)] px-[var(--ds-gutter)] py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(5,minmax(0,1fr))]">
          <div className="max-w-md">
            <p>
              <BrandLogo size={43.2} alt={brandTagline ? `${brandName} ${brandTagline}` : brandName} />
            </p>
            {description ? (
              <div className="mt-4 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
                {description}
              </div>
            ) : null}
            {socialLinks.length ? (
              <ul className="mt-6 flex gap-3" aria-label="Social media">
                {socialLinks.map((social) => {
                  const Icon = socialIcons[social.icon];
                  return (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={social.label}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--ds-color-border-strong)] text-[var(--ds-color-foreground-muted)] transition-colors duration-[var(--ds-motion-fast)] hover:border-[var(--ds-color-gold)] hover:text-[var(--ds-color-gold)] focus-visible:outline-none focus-visible:shadow-[var(--ds-shadow-focus)]"
                      >
                        <Icon />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={bookingHref}>{bookingLabel}</ButtonLink>
              {actions}
            </div>
          </div>

          <FooterColumn title="Services" links={serviceLinks} />
          <FooterColumn title="Fleet" links={fleetLinks} />
          <FooterColumn title="Company" links={resolvedCompany} />

          <div>
            {resolvedSupport.length ? <FooterColumn title="Support" links={resolvedSupport} /> : null}
            {contactLinks.length ? (
              <div className="mt-6">
                <h2 className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-foreground-muted)]">
                  Contact
                </h2>
                <FooterLinkList links={contactLinks} />
              </div>
            ) : null}
            {onCookieSettings ? (
              <button
                type="button"
                onClick={onCookieSettings}
                className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--ds-color-border-strong)] bg-transparent px-3.5 text-xs font-medium text-[var(--ds-color-foreground-muted)] transition-colors duration-[var(--ds-motion-fast)] hover:border-[var(--ds-color-gold)] hover:text-[var(--ds-color-foreground)] focus-visible:outline-none focus-visible:shadow-[var(--ds-shadow-focus)]"
              >
                <Cookie aria-hidden="true" size={14} strokeWidth={1.8} />
                Cookie settings
              </button>
            ) : null}
          </div>

          {showPayments ? (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[var(--ds-tracking-caps)] text-[var(--ds-color-foreground-muted)]">
                We accept
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Accepted payment methods">
                {paymentBadges.map((badge) => (
                  <li
                    key={badge}
                    className="rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border-strong)] px-2.5 py-1.5 text-[0.625rem] font-bold uppercase tracking-wide text-[var(--ds-color-foreground-muted)]"
                  >
                    {badge}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-[var(--ds-color-foreground-muted)]">
                Secure payments powered by Stripe
              </p>
            </div>
          ) : null}
        </div>

        {legalLinks.length && supportLinks.length ? (
          <nav aria-label="Legal" className="mt-10 border-t border-[var(--ds-color-border)] pt-6">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <PublicLink href={link.href} variant="subtle" className="min-h-0 text-xs">
                    {link.label}
                  </PublicLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <div className="mt-10 border-t border-[var(--ds-color-border)] pt-6">
          {facts.length ? (
            <dl className="grid gap-x-8 gap-y-3 text-xs text-[var(--ds-color-foreground-muted)] sm:grid-cols-2 lg:grid-cols-4">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-semibold uppercase tracking-[0.08em]">{fact.label}</dt>
                  <dd className="mt-1 text-[var(--ds-color-foreground)]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <p className={cn("text-xs text-[var(--ds-color-foreground-muted)]", facts.length && "mt-6")}>
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
