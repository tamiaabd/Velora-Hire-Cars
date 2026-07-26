import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/design-system/primitives";
import { LUXE_SERVICES } from "@/features/public-site/data/luxe-homepage-data";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

/** "Our services" — 8 image cards from the approved mockup. */
export function LuxeServices() {
  return (
    <section className={`${styles.section} ${styles.sectionSubtle}`} id="services" aria-labelledby="services-title">
      <div className={styles.container}>
        <header className={styles.sectionHead}>
          <h2 id="services-title" className={styles.sectionTitle}>
            Our services
          </h2>
        </header>

        <div className={styles.servicesGrid}>
          {LUXE_SERVICES.map((service) => (
            <a key={service.slug} href="/booking" className={styles.serviceCard}>
              <img src={service.image} alt="" loading="lazy" decoding="async" width={1200} height={800} />
              <span className={styles.serviceCardScrim} aria-hidden="true" />
              <span className={styles.serviceCardBody}>
                <h3 className={styles.serviceCardTitle}>{service.title}</h3>
                <p className={styles.serviceCardTagline}>{service.tagline}</p>
              </span>
            </a>
          ))}
        </div>

        <div className={styles.servicesAction}>
          <ButtonLink href="/booking" shape="pill" variant="ghost">
            View all services
            <ArrowRight aria-hidden="true" size={16} strokeWidth={1.8} />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
