import type { MouseEventHandler, ReactNode } from "react";
import { ArrowRight, Plane, ShieldCheck, Clock } from "lucide-react";
import { ButtonLink } from "@/design-system/primitives";
import { media, mediaAlt } from "@/features/public-site/media";
import type { CompanyHeroContent } from "@/features/company-content/types";
import styles from "@/features/public-site/components/public-homepage.module.css";

interface HomepageHeroProps {
  hero: CompanyHeroContent;
  onBookClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Rendered inside the hero, directly under the copy column (quote card). */
  children?: ReactNode;
}

const trustPoints = [
  { icon: ShieldCheck, label: "Licensed Booking Service Provider" },
  { icon: Plane, label: "Sydney metro & airport trips" },
  { icon: Clock, label: "Fare estimate before submission" },
];

/**
 * Cinematic homepage hero. The photography is a semantic <picture> (desktop +
 * mobile art direction) positioned absolutely behind the copy with a dark
 * gradient scrim. The hero image is the LCP element (fetchPriority high, eager).
 */
export function HomepageHero({ hero, onBookClick, children }: HomepageHeroProps) {
  return (
    <section className={styles.hero} aria-labelledby="homepage-title">
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet={media.hero.mobile}
          type="image/webp"
        />
        <source
          media="(min-width: 768px)"
          srcSet={`${media.hero.desktop} 1x`}
          type="image/webp"
        />
        <img
          className={styles.heroMedia}
          src={media.hero.desktop}
          alt={mediaAlt.heroDesktop}
          width={1672}
          height={941}
          sizes="100vw"
          fetchPriority="high"
          loading="eager"
          decoding="async"
        />
      </picture>
      <div className={styles.heroScrim} aria-hidden="true" />

      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>
            <span className={styles.heroEyebrowDot} aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 id="homepage-title" className={styles.heroTitle}>
            {hero.title}
          </h1>
          <p className={styles.heroDescription}>{hero.description}</p>

          <div className={styles.heroActions}>
            <ButtonLink
              href="/booking"
              onClick={onBookClick}
              shape="pill"
              size="lg"
              variant="primary"
            >
              Book now
              <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
            </ButtonLink>
          </div>

          <ul className={styles.heroTrust} aria-label="Why book with us">
            {trustPoints.map((point) => (
              <li key={point.label} className={styles.heroTrustItem}>
                <point.icon aria-hidden="true" size={16} strokeWidth={1.8} />
                <span>{point.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {children}
      </div>
    </section>
  );
}
