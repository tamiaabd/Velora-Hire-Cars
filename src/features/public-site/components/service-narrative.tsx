import type { MouseEventHandler } from "react";
import { ArrowUpRight } from "lucide-react";
import { PublicLink } from "@/design-system/primitives";
import { ServiceIcon } from "@/features/public-site/components/service-icon";
import { media, mediaAlt } from "@/features/public-site/media";
import styles from "@/features/public-site/components/public-homepage.module.css";
import type {
  HomepageServiceViewModel,
  HomepageViewModel,
} from "@/features/public-site/homepage-view-model";

/** Map a service id to its approved photographic asset + alt text. */
function serviceMedia(id: string): { src: string; alt: string } | null {
  switch (id) {
    case "airport-taxi":
      return { src: media.services.airport, alt: mediaAlt.serviceAirport };
    case "local-taxi":
      return { src: media.services.local, alt: mediaAlt.serviceLocal };
    case "wheelchair-accessible-taxi":
      return { src: media.services.accessible, alt: mediaAlt.serviceAccessible };
    case "maxi-taxi":
      return { src: media.services.maxi, alt: mediaAlt.serviceMaxi };
    case "corporate-prebooked-taxi":
      return { src: media.services.corporate, alt: mediaAlt.serviceCorporate };
    default:
      return null;
  }
}

interface ServiceNarrativeProps {
  featuredService: HomepageServiceViewModel | null;
  intro: HomepageViewModel["servicesIntro"];
  onBookingClick?: MouseEventHandler<HTMLAnchorElement>;
  supportingServices: HomepageServiceViewModel[];
}

export function ServiceNarrative({
  featuredService,
  intro,
  onBookingClick,
  supportingServices,
}: ServiceNarrativeProps) {
  const allServices = featuredService ? [featuredService, ...supportingServices] : supportingServices;
  return (
    <section id="services" className={styles.section} aria-labelledby="services-title">
      <div className={styles.container}>
        <header className={styles.sectionHeader}>
          <p className={styles.eyebrow}>{intro.eyebrow}</p>
          <h2 id="services-title" className={styles.sectionTitle}>
            {intro.title}
          </h2>
          {intro.description ? <p className={styles.sectionDescription}>{intro.description}</p> : null}
        </header>

        {allServices.length > 0 ? (
          <div className={styles.serviceGrid}>
            {allServices.map((service) => {
              const image = serviceMedia(service.id);
              return (
                <article className={styles.serviceCard} key={service.id}>
                  {image ? (
                    <div className={styles.serviceCardMedia}>
                      <img
                        src={image.src}
                        alt={image.alt}
                        width={1200}
                        height={800}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ) : (
                    <div className={styles.serviceCardMedia} aria-hidden="true">
                      <span className={styles.serviceCardGlyph}>
                        <ServiceIcon name={service.icon} />
                      </span>
                    </div>
                  )}
                  <div className={styles.serviceCardBody}>
                    <p className={styles.eyebrow}>{service.eyebrow}</p>
                    <h3 className={styles.serviceCardTitle}>{service.title}</h3>
                    <p className={styles.serviceCardText}>{service.description}</p>
                    {service.metric ? <p className={styles.serviceCardMetric}>{service.metric}</p> : null}
                    <PublicLink
                      href={service.bookingHref}
                      onClick={onBookingClick}
                      className={styles.serviceCardAction}
                    >
                      {service.bookingLabel}
                      <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                    </PublicLink>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className={styles.emptyState}>
            Service information is being prepared. You can still send a Sydney booking request or
            call to discuss the journey.
          </p>
        )}
      </div>
    </section>
  );
}

