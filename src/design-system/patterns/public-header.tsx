"use client";

import * as React from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ButtonLink, PublicLink } from "../primitives";
import { BrandLogo } from "../foundations";
import { MobileNavigation, type PublicNavigationItem } from "./mobile-navigation";

export interface PublicHeaderProps extends React.HTMLAttributes<HTMLElement> {
  brandName: string;
  /** @deprecated The logo artwork already carries the strapline; kept for API compatibility. */
  brandTagline?: string;
  homeHref?: string;
  navigation?: readonly PublicNavigationItem[];
  whatsappHref?: string;
  bookingHref?: string;
  bookingLabel?: string;
  onBookingClick?: React.MouseEventHandler<HTMLAnchorElement>;
  onWhatsAppClick?: React.MouseEventHandler<HTMLAnchorElement>;
  actions?: React.ReactNode;
  compressionTargetId?: string;
}

export function PublicHeader({
  brandName,
  brandTagline,
  homeHref = "/",
  navigation = [],
  whatsappHref,
  bookingHref = "/booking",
  bookingLabel = "Book now",
  onBookingClick,
  onWhatsAppClick,
  actions,
  compressionTargetId,
  className,
  ...props
}: PublicHeaderProps) {
  const fallbackSentinelRef = React.useRef<HTMLDivElement>(null);
  const [compressed, setCompressed] = React.useState(false);

  React.useEffect(() => {
    const target =
      (compressionTargetId ? document.getElementById(compressionTargetId) : null) ??
      fallbackSentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => setCompressed(!entry.isIntersecting),
      { rootMargin: "0px", threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [compressionTargetId]);

  return (
    <>
      <div ref={fallbackSentinelRef} aria-hidden className="h-px w-full" />
      <header
        className={cn(
          "sticky top-0 z-[var(--ds-z-navigation)] border-b border-transparent bg-[color-mix(in_srgb,var(--ds-color-canvas)_92%,transparent)] backdrop-blur-md transition-[min-height,background-color,border-color,box-shadow] duration-[var(--ds-motion-standard)]",
          compressed && "border-[var(--ds-color-border)] bg-[var(--ds-color-canvas)] shadow-[var(--ds-shadow-sm)]",
          className,
        )}
        data-compressed={compressed || undefined}
        {...props}
      >
        <div
          className={cn(
            "ds-safe-inline mx-auto flex max-w-[var(--ds-container)] items-center gap-4 transition-[min-height] duration-[var(--ds-motion-standard)]",
            compressed ? "min-h-[var(--ds-header-height-compact)]" : "min-h-[var(--ds-header-height)]",
          )}
        >
          <PublicLink
            href={homeHref}
            variant="navigation"
            aria-label={brandTagline ? `${brandName} ${brandTagline} home` : `${brandName} home`}
            className="mr-auto min-h-[var(--ds-touch-target)] gap-2.5 no-underline"
          >
            <BrandLogo size={32.4} className="shrink-0" />
          </PublicLink>

          {navigation.length ? (
            <nav aria-label="Primary navigation" className="hidden lg:block">
              <ul className="flex items-center gap-5">
                {navigation.map((item) => (
                  <li key={`${item.href}-${item.label}`}>
                    <PublicLink href={item.href} variant="navigation" className="text-sm font-medium no-underline">
                      {item.label}
                    </PublicLink>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="hidden items-center gap-2 md:flex">
            {whatsappHref ? (
              <ButtonLink href={whatsappHref} target="_blank" variant="ghost" size="sm" onClick={onWhatsAppClick}>
                <MessageCircle aria-hidden className="h-4 w-4 text-[var(--ds-color-gold)]" />
                WhatsApp
              </ButtonLink>
            ) : null}
            <ButtonLink href={bookingHref} size="sm" onClick={onBookingClick}>
              {bookingLabel}
            </ButtonLink>
            {actions}
          </div>

          <div className="md:hidden">
            <MobileNavigation
              brandName={brandName}
              navigation={navigation}
              whatsappHref={whatsappHref}
              bookingHref={bookingHref}
              bookingLabel={bookingLabel}
              onBookingClick={onBookingClick}
              onWhatsAppClick={onWhatsAppClick}
              actions={actions}
            />
          </div>
        </div>
      </header>
    </>
  );
}
