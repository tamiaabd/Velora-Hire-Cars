"use client";

import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Luggage, Users } from "lucide-react";
import { ButtonLink, IconButton, PublicLink } from "@/design-system/primitives";
import { FEATURED_FLEET } from "@/features/fleet/fleet-data";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

/**
 * "Our luxury fleet" — horizontal carousel of featured vehicles.
 * Prices are placeholders (see fleet-data.ts). Display-only showcase.
 */
export function LuxeFleetCarousel() {
  const railRef = useRef<HTMLDivElement>(null);

  function scrollByCard(direction: 1 | -1) {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector<HTMLElement>("article");
    const distance = card ? card.offsetWidth + 20 : 320;
    rail.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <section className={styles.section} id="fleet" aria-labelledby="fleet-title">
      <div className={styles.container}>
        <header className={styles.sectionHead}>
          <h2 id="fleet-title" className={styles.sectionTitle}>
            Our luxury fleet
          </h2>
          <PublicLink href="/fleet" variant="subtle" className={styles.sectionHeadLink}>
            View all fleet
            <ArrowRight aria-hidden="true" size={16} strokeWidth={1.8} />
          </PublicLink>
        </header>

        <div className={styles.fleetRail} ref={railRef}>
          {FEATURED_FLEET.map((vehicle) => (
            <article key={vehicle.name} className={styles.fleetCard}>
              <div className={styles.fleetCardMedia}>
                {vehicle.popular ? <span className={styles.fleetPopular}>Popular</span> : null}
                <img src={vehicle.image} alt={vehicle.name} loading="lazy" decoding="async" width={1000} height={700} />
              </div>
              <div className={styles.fleetCardBody}>
                <h3 className={styles.fleetCardName}>{vehicle.name}</h3>
                <p className={styles.fleetCardSpecs}>
                  <span>
                    <Users aria-hidden="true" size={15} /> {vehicle.passengers}
                  </span>
                  <span>
                    <Luggage aria-hidden="true" size={15} /> {vehicle.luggage}
                  </span>
                </p>
                <p className={styles.fleetCardPrice}>From ${vehicle.priceFrom} / hour</p>
                <ButtonLink href="/fleet" variant="ghost" shape="pill">
                  View details
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>

        <div className={styles.reviewsArrows} style={{ justifyContent: "center", marginTop: "var(--ds-space-4)" }}>
          <IconButton label="Scroll fleet backwards" icon={ChevronLeft} onClick={() => scrollByCard(-1)} />
          <IconButton label="Scroll fleet forwards" icon={ChevronRight} onClick={() => scrollByCard(1)} />
        </div>
      </div>
    </section>
  );
}
