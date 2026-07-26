import type { MouseEventHandler, ReactNode } from "react";
import { ArrowRight, BadgeCheck, CarFront, Clock3, ShieldCheck, Star } from "lucide-react";
import { ButtonLink } from "@/design-system/primitives";
import { REVIEWS_RATING } from "@/features/public-site/data/luxe-homepage-data";
import base from "@/features/public-site/components/public-homepage.module.css";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

interface LuxeHeroProps {
  onBookClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Quick-quote launcher rendered under the hero copy. */
  children?: ReactNode;
}

const heroBadges = [
  { icon: BadgeCheck, label: "Professional Chauffeurs" },
  { icon: CarFront, label: "Luxury Vehicles" },
  { icon: Clock3, label: "24/7 Service" },
  { icon: ShieldCheck, label: "Fixed Pricing" },
];

/**
 * Velora hero — full-bleed chauffeur photography, serif headline with a
 * gold script accent, CTA pair, trust badges, and the quick-quote launcher.
 * The hero image is the LCP element (fetchPriority high, eager).
 * Rating chip shows placeholder review data — see luxe-homepage-data.ts.
 */
export function LuxeHero({ onBookClick, children }: LuxeHeroProps) {
  return (
    <section className={base.hero} aria-labelledby="homepage-title">
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/home/hero-luxe-mobile.webp" type="image/webp" />
        <source media="(min-width: 768px)" srcSet="/images/home/hero-luxe-desktop.webp 1x" type="image/webp" />
        <img
          className={base.heroMedia}
          src="/images/home/hero-luxe-desktop.webp"
          alt="A Velora chauffeur opening the door of a luxury sedan for a passenger"
          width={1672}
          height={941}
          sizes="100vw"
          fetchPriority="high"
          loading="eager"
          decoding="async"
        />
      </picture>
      <div className={base.heroScrim} aria-hidden="true" />

      <div className={base.heroInner}>
        <div className={base.heroCopy}>
          <h1 id="homepage-title" className={base.heroTitle}>
            Velora Chauffeur &amp; Hire Cars
          </h1>
          <p className={base.heroDescription}>
            Premium Chauffeur &amp; Luxury Car Services
          </p>

          <div className={base.heroActions}>
            <ButtonLink href="/booking" onClick={onBookClick} shape="pill" size="lg" variant="primary">
              Book now
              <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
            </ButtonLink>
            <ButtonLink href="#instant-booking" shape="pill" size="lg" variant="ghost">
              Get instant quote
            </ButtonLink>
          </div>

          <ul className={styles.heroBadges} aria-label="Why book with Velora">
            {heroBadges.map((badge) => (
              <li key={badge.label} className={styles.heroBadgeItem}>
                <badge.icon aria-hidden="true" size={16} strokeWidth={1.8} />
                <span>{badge.label}</span>
              </li>
            ))}
          </ul>

          <p className={styles.ratingChip}>
            <strong>{REVIEWS_RATING.score}/</strong>
            <span className={styles.ratingChipStars} aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={14} fill="currentColor" strokeWidth={0} />
              ))}
            </span>
            <span>{REVIEWS_RATING.countLabel} Google reviews</span>
          </p>
        </div>

        {children}
      </div>
    </section>
  );
}
