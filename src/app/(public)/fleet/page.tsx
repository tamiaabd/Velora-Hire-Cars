import type { Metadata } from "next";
import { Luggage, Users } from "lucide-react";
import { businessInfo, legalLinks } from "@/features/company-content/business-info";
import { FLEET_VEHICLES } from "@/features/fleet/fleet-data";
import { FleetTileImage } from "@/features/fleet/fleet-tile-image";
import { PublicHeader } from "@/design-system/patterns/public-header";
import { PublicFooter } from "@/design-system/patterns/public-footer";
import { ButtonLink } from "@/design-system/primitives";
import { CookieSettingsButton } from "@/app/cookie-settings-button";
import luxe from "@/features/public-site/components/luxe-homepage.module.css";

export const metadata: Metadata = {
  title: "Our fleet",
  description:
    "Explore the Velora fleet — 24 luxury sedans, SUVs and people movers from Lexus to Rolls-Royce, with professional chauffeurs across Australia.",
};

const fleetNavigation = [
  { label: "Home", href: "/" },
  { label: "Fleet", href: "/fleet" },
  { label: "Services", href: "/#services" },
  { label: "About Us", href: "/about-us" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Contact", href: "/contact-us" },
] as const;

/** /fleet — display-only showcase of the 24-vehicle luxury fleet. */
export default function FleetPage() {
  return (
    <div className="min-h-screen bg-[var(--ds-color-canvas)] text-[var(--ds-color-foreground)]">
      <a className="ds-skip-link" href="#main-content">
        Skip to main content
      </a>
      <PublicHeader
        brandName="Velora"
        brandTagline="Hire Cars"
        navigation={fleetNavigation}
        phone={businessInfo.phoneDisplay}
        phoneLabel="Call"
        phoneSubtext="24/7 Bookings"
      />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className={luxe.section} aria-labelledby="fleet-page-title">
          <div className={luxe.container}>
            <header className={luxe.sectionHead}>
              <h1 id="fleet-page-title" className={luxe.sectionTitle}>
                Our luxury fleet
              </h1>
            </header>
            <p
              className="mx-auto mt-4 max-w-2xl text-center text-sm text-[var(--ds-color-foreground-muted)]"
            >
              24 premium vehicles — from executive sedans to ultra-luxury SUVs — each with a
              professional chauffeur, fixed pricing and 24/7 availability.
            </p>

            <div className={luxe.fleetGrid}>
              {FLEET_VEHICLES.map((vehicle) => (
                <article key={vehicle.slug} className={luxe.fleetTile}>
                  <span className={luxe.fleetTileNumber}>{vehicle.id}.</span>
                  <div className={luxe.fleetTileMedia}>
                    <FleetTileImage src={vehicle.image} alt={vehicle.name} />
                  </div>
                  <div className={luxe.fleetTileBody}>
                    <h2 className={luxe.fleetTileName}>{vehicle.name}</h2>
                    <p className={luxe.fleetTileCategory}>{vehicle.category}</p>
                    <p className={luxe.fleetTileSpecs}>
                      <span>
                        <Users aria-hidden="true" size={15} /> {vehicle.passengers} Passengers
                      </span>
                      <span>
                        <Luggage aria-hidden="true" size={15} /> {vehicle.luggage} Luggage
                      </span>
                    </p>
                    <ButtonLink href="/booking" variant="outline" shape="pill" size="sm" className="mt-2">
                      Book now
                    </ButtonLink>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter
        brandName="Velora"
        description="Australia's most trusted luxury chauffeur service provider. Experience excellence, comfort and reliability with every ride."
        navigation={fleetNavigation}
        contactLinks={[
          { label: businessInfo.phoneDisplay, href: `tel:${businessInfo.phone}` },
          { label: businessInfo.email, href: `mailto:${businessInfo.email}` },
        ]}
        legalLinks={legalLinks}
        facts={[
          { label: "Service area", value: businessInfo.serviceArea },
          { label: "BSP licence", value: businessInfo.bspLicenceNumber },
          { label: "Operator", value: businessInfo.operator },
        ]}
        showPayments
        onCookieSettings={undefined}
        actions={<CookieSettingsButton className="text-sm font-semibold text-[var(--ds-color-accent)]" />}
      />
    </div>
  );
}
