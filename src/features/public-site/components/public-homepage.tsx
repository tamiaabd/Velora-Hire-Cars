"use client";

import { PublicFooter } from "@/design-system/patterns/public-footer";
import { PublicHeader } from "@/design-system/patterns/public-header";
import { PublicShell } from "@/design-system/layouts/public-shell";
import { trackTaxiActivation, trackWebsiteCallClick } from "@/features/analytics/client";
import { businessInfo, legalLinks } from "@/features/company-content/business-info";
import { resetMeasurementConsent, trackContactConversion } from "@/lib/google-ads";
import { AssistanceBar } from "@/features/public-site/components/assistance-bar";
import { JourneyLauncher } from "@/features/public-site/components/journey-launcher";
import { LuxeFleetCarousel } from "@/features/public-site/components/luxe-fleet-carousel";
import { LuxeHero } from "@/features/public-site/components/luxe-hero";
import { LuxeHowItWorks } from "@/features/public-site/components/luxe-how-it-works";
import { LuxeInstantBooking } from "@/features/public-site/components/luxe-instant-booking";
import { LuxeReviews } from "@/features/public-site/components/luxe-reviews";
import { LuxeServices } from "@/features/public-site/components/luxe-services";
import { LuxeWhyChoose } from "@/features/public-site/components/luxe-why-choose";
import { LUXE_SERVICES } from "@/features/public-site/data/luxe-homepage-data";
import base from "@/features/public-site/components/public-homepage.module.css";
import luxe from "@/features/public-site/components/luxe-homepage.module.css";

const homepageNavigation = [
  { label: "Home", href: "/" },
  { label: "Fleet", href: "/fleet" },
  { label: "Services", href: "#services" },
  { label: "Airport Transfers", href: "#services" },
  { label: "Corporate", href: "#services" },
  { label: "Weddings", href: "#services" },
  { label: "About Us", href: "/about-us" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "/contact-us" },
] as const;

/** Velora public homepage — composed per the approved redesign mockups. */
export function PublicHomepage() {
  function handleBookingClick() {
    trackTaxiActivation();
  }

  function handlePhoneClick() {
    trackContactConversion();
    trackWebsiteCallClick();
  }

  function handleEmailClick() {
    trackContactConversion();
  }

  const footerFacts = [
    { label: "Service area", value: businessInfo.serviceArea },
    { label: "Licence", value: `${businessInfo.bspLicenceStatement} · ${businessInfo.bspLicenceNumber}` },
    ...(businessInfo.operator ? [{ label: "Operator", value: businessInfo.operator }] : []),
    ...(businessInfo.abn ? [{ label: "ABN", value: businessInfo.abn }] : []),
  ];

  return (
    <PublicShell
      header={
        <PublicHeader
          brandName="Velora"
          brandTagline="Hire Cars"
          navigation={homepageNavigation}
          phone={businessInfo.phoneDisplay}
          phoneLabel="Call"
          phoneSubtext="24/7 Bookings"
          bookingLabel="Book now"
          onBookingClick={handleBookingClick}
          compressionTargetId="homepage-title"
          onPhoneClick={handlePhoneClick}
        />
      }
      footer={
        <PublicFooter
          brandName="Velora"
          description="Australia's most trusted luxury chauffeur service provider. Experience excellence, comfort and reliability with every ride."
          navigation={homepageNavigation}
          serviceLinks={LUXE_SERVICES.map((service) => ({
            label: service.title,
            href: "/booking",
          }))}
          fleetLinks={[
            { label: "Mercedes S-Class", href: "/fleet" },
            { label: "BMW 7 Series", href: "/fleet" },
            { label: "Mercedes V-Class", href: "/fleet" },
            { label: "Luxury SUV", href: "/fleet" },
            { label: "Executive Sedan", href: "/fleet" },
            { label: "All Vehicles", href: "/fleet" },
          ]}
          companyLinks={[
            { label: "About Us", href: "/about-us" },
            { label: "Reviews", href: "#reviews" },
            { label: "Contact Us", href: "/contact-us" },
          ]}
          supportLinks={[
            { label: "Booking Guide", href: "/booking" },
            { label: "Terms & Conditions", href: "/terms-and-conditions" },
            { label: "Privacy Policy", href: "/privacy-policy" },
            { label: "Cancellation Policy", href: "/cancellation-policy" },
          ]}
          contactLinks={[
            {
              label: businessInfo.phoneDisplay,
              href: `tel:${businessInfo.phone}`,
              onClick: handlePhoneClick,
            },
            {
              label: businessInfo.email,
              href: `mailto:${businessInfo.email}`,
              onClick: handleEmailClick,
            },
          ]}
          legalLinks={legalLinks}
          facts={footerFacts}
          bookingLabel="Book now"
          showPayments
          onCookieSettings={resetMeasurementConsent}
        />
      }
    >
      <div className={base.page}>
        <LuxeHero onBookClick={handleBookingClick}>
          <JourneyLauncher />
        </LuxeHero>
        <LuxeWhyChoose />
        <LuxeServices />
        <LuxeFleetCarousel />
        <LuxeHowItWorks />
        <section className={`${luxe.section} ${luxe.sectionSubtle}`} aria-label="Reviews and instant booking">
          <div className={luxe.container}>
            <div className={luxe.reviewBookingRow}>
              <LuxeReviews />
              <LuxeInstantBooking />
            </div>
          </div>
        </section>
        <AssistanceBar onPhoneClick={handlePhoneClick} onEmailClick={handleEmailClick} />
      </div>
    </PublicShell>
  );
}
