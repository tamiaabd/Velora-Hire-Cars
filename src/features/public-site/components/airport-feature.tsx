import type { MouseEventHandler } from "react";
import { ArrowRight, Luggage, Plane, Clock4, Building2 } from "lucide-react";
import { ButtonLink, PublicLink } from "@/design-system/primitives";
import { media, mediaAlt } from "@/features/public-site/media";
import styles from "@/features/public-site/components/public-homepage.module.css";

interface AirportFeatureProps {
  onBookClick?: MouseEventHandler<HTMLAnchorElement>;
}

const reminders = [
  { icon: Plane, text: "Add your flight number and terminal so the driver is ready when you land." },
  { icon: Luggage, text: "Note passenger and luggage counts — they shape the vehicle request." },
  { icon: Clock4, text: "Book early-morning departures ahead so dispatch can review the pickup time." },
];

/**
 * Featured airport editorial section. Honest framing: we recommend advance
 * booking; we do NOT promise flight tracking unless the service provides it.
 */
export function AirportFeature({ onBookClick }: AirportFeatureProps) {
  return (
    <section className={`${styles.section} ${styles.subtleSection}`} aria-labelledby="airport-title">
      <div className={styles.container}>
        <div className={styles.airportFeature}>
          <div className={styles.airportMedia}>
            <img
              src={media.airportFeature}
              alt={mediaAlt.airportFeature}
              width={1800}
              height={1125}
              loading="lazy"
              decoding="async"
            />
            <div className={styles.airportMediaScrim} aria-hidden="true" />
            <span className={styles.airportMediaTag}>
              <Building2 aria-hidden="true" size={15} /> Sydney Airport · Domestic & International
            </span>
          </div>

          <div className={styles.airportCopy}>
            <p className={styles.eyebrow}>Airport transfers</p>
            <h2 id="airport-title" className={styles.airportTitle}>
              Sydney Airport, arranged with time to spare
            </h2>
            <p className={styles.airportText}>
              Send a pickup or drop-off request for Sydney Airport terminals. Add your terminal and
              flight details when you book, and request a vehicle that fits your group and luggage.
            </p>

            <ul className={styles.airportList}>
              {reminders.map((item) => (
                <li key={item.text} className={styles.airportListItem}>
                  <span className={styles.airportListIcon} aria-hidden="true">
                    <item.icon size={18} strokeWidth={1.8} />
                  </span>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>

            <div className={styles.airportActions}>
              <ButtonLink href="/booking?preset=airport" onClick={onBookClick} shape="pill">
                Start an airport booking
                <ArrowRight aria-hidden="true" size={17} strokeWidth={1.8} />
              </ButtonLink>
              <PublicLink href="/contact-us">Contact us first</PublicLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
