"use client";

import { MessageCircle } from "lucide-react";
import { BookingPageClient } from "@/features/booking/components/booking-page-client";
import { businessInfo, legalLinks } from "@/features/company-content/business-info";
import { PublicHeader } from "@/design-system/patterns/public-header";
import { PublicFooter } from "@/design-system/patterns/public-footer";
import { ButtonLink } from "@/design-system/primitives";
import { resetMeasurementConsent } from "@/lib/google-ads";
import { trackContactConversion } from "@/lib/google-ads";
import { trackTaxiCallClick } from "@/features/analytics/client";

const headerNavigation = [
  { label: "Home", href: "/" },
  { label: "Fleet", href: "/fleet" },
  { label: "Services", href: "/#services" },
  { label: "Contact", href: "/contact-us" },
] as const;

export function BookingPublicPage() {
  function handlePhoneClick() {
    trackContactConversion();
    trackTaxiCallClick();
  }

  return (
    <div className="min-h-screen bg-[var(--ds-color-canvas)] text-[var(--ds-color-foreground)]">
      <a className="ds-skip-link" href="#main-content">Skip to main content</a>
      <PublicHeader
        brandName="Velora"
        brandTagline="Hire Cars"
        navigation={headerNavigation}
        whatsappHref={businessInfo.whatsappUrl}
        onWhatsAppClick={trackContactConversion}
        bookingLabel="Booking"
      />
      <BookingPageClient />
      <PublicFooter
        brandName="Velora"
        description="Licensed Sydney chauffeur booking and dispatch for local, airport, group and accessible requests."
        navigation={headerNavigation}
        contactLinks={[
          { label: businessInfo.phoneDisplay, href: `tel:${businessInfo.phone}`, onClick: handlePhoneClick },
          { label: businessInfo.email, href: `mailto:${businessInfo.email}` },
          { label: "Contact and support", href: "/contact-us" },
        ]}
        legalLinks={legalLinks.map((item) => ({ label: item.label, href: item.href }))}
        facts={[
          { label: "Service area", value: businessInfo.serviceArea },
          { label: "BSP licence", value: businessInfo.bspLicenceNumber },
          { label: "Operator", value: businessInfo.operator },
          { label: "Provider", value: businessInfo.bspLicenceStatement },
        ]}
        onCookieSettings={resetMeasurementConsent}
        actions={businessInfo.whatsappUrl && (
          <ButtonLink href={businessInfo.whatsappUrl} target="_blank" variant="outline" onClick={trackContactConversion}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
          </ButtonLink>
        )}
      />
    </div>
  );
}
