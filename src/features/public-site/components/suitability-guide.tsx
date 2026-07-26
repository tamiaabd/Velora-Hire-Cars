import { Accessibility, Baby, BriefcaseBusiness, CarFront, Luggage, Users } from "lucide-react";
import type { HomepageSuitabilityOption } from "@/features/public-site/homepage-view-model";
import styles from "@/features/public-site/components/public-homepage.module.css";

interface SuitabilityGuideProps {
  options: HomepageSuitabilityOption[];
}

export function SuitabilityGuide({ options }: SuitabilityGuideProps) {
  return (
    <section
      id="vehicle-suitability"
      className={`${styles.section} ${styles.subtleSection}`}
      aria-labelledby="suitability-title"
    >
      <div className={styles.container}>
        <div className={styles.suitabilityIntro}>
          <header className={styles.sectionHeader}>
            <p className={styles.eyebrow}>Vehicle suitability</p>
            <h2 id="suitability-title" className={styles.sectionTitle}>
              Describe the trip. We’ll help shape the request.
            </h2>
          </header>
          <div className={styles.suitabilityAside}>
            <p className={styles.supportingText}>
              Passenger count, luggage, accessibility, a baby-seat request, and trip type help
              us match the right vehicle to your journey. Share the details — we’ll handle the rest.
            </p>
            <div className={styles.journeyModes} aria-label="Requirements captured during booking">
              <span className={styles.metric}><Luggage aria-hidden="true" size={15} /> Luggage</span>
              <span className={styles.metric}><Baby aria-hidden="true" size={15} /> Baby seat</span>
              <span className={styles.metric}><Accessibility aria-hidden="true" size={15} /> Access</span>
            </div>
          </div>
        </div>

        <div className={styles.suitabilityGrid}>
          {options.map((option) => {
            const Icon = getSuitabilityIcon(option.name);

            return (
              <article className={styles.suitabilityCard} key={option.name}>
                <div>
                  <span className={styles.suitabilityIcon}>
                    <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
                  </span>
                  <h3 className={styles.suitabilityLabel}>{option.label}</h3>
                  <p className={styles.suitabilityGuidance}>{option.passengerGuidance}</p>
                  <p className={styles.suitabilityGuidance}>{option.detail}</p>
                </div>
                {option.requiresDispatchConfirmation ? (
                  <p className={styles.requestStatus}>Request · dispatch confirms</p>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function getSuitabilityIcon(name: string) {
  if (name.includes("Wheelchair")) return Accessibility;
  if (name.includes("11")) return Users;
  if (name === "Maxi") return Luggage;
  if (name === "Premium") return BriefcaseBusiness;
  return CarFront;
}
