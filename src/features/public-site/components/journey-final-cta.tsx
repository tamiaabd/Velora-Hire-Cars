import type { MouseEventHandler } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { ButtonLink } from "@/design-system/primitives";
import { protectedCompanyFacts } from "@/features/company-content/protected-content";
import styles from "@/features/public-site/components/public-homepage.module.css";

interface JourneyFinalCtaProps {
  onBookClick?: MouseEventHandler<HTMLAnchorElement>;
  onPhoneClick?: MouseEventHandler<HTMLAnchorElement>;
}

export function JourneyFinalCta({ onBookClick, onPhoneClick }: JourneyFinalCtaProps) {
  return (
    <section className={styles.ctaSection} aria-labelledby="final-journey-title">
      <div className={styles.container}>
        <div className={styles.ctaPanel}>
          <div>
            <p className={styles.eyebrow}>Continue the journey</p>
            <h2 id="final-journey-title" className={styles.ctaTitle}>
              Give your next trip a clear starting point.
            </h2>
            <p className={styles.ctaDescription}>
              Send the pickup, destination, timing, and passenger requirements for dispatch
              confirmation.
            </p>
          </div>
          <div className={styles.ctaActions}>
            <ButtonLink
              href="/booking"
              onClick={onBookClick}
              shape="pill"
              size="lg"
              variant="secondary"
            >
              Start a booking
              <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
            </ButtonLink>
            <ButtonLink
              href={`tel:${protectedCompanyFacts.phone}`}
              onClick={onPhoneClick}
              shape="pill"
              size="lg"
              variant="surface"
            >
              <Phone aria-hidden="true" size={18} strokeWidth={1.8} />
              Call {protectedCompanyFacts.phoneDisplay}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
