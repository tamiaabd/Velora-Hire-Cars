import { CalendarDays, CarFront, CreditCard, Calculator, ShieldCheck, UserCheck } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "@/features/public-site/data/luxe-homepage-data";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

const stepIcons = [CalendarDays, CarFront, Calculator, CreditCard, UserCheck, ShieldCheck];

/** "How it works" — 6 numbered steps from the approved mockup. */
export function LuxeHowItWorks() {
  return (
    <section className={styles.section} aria-labelledby="how-it-works-title">
      <div className={styles.container}>
        <header className={styles.sectionHead}>
          <h2 id="how-it-works-title" className={styles.sectionTitle}>
            How it works
          </h2>
        </header>

        <ol className={styles.stepsList}>
          {HOW_IT_WORKS_STEPS.map((step, index) => {
            const Icon = stepIcons[index % stepIcons.length];
            return (
              <li key={step.title} className={styles.stepItem}>
                <span className={styles.stepIcon} aria-hidden="true">
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <span className={styles.stepNumber}>{index + 1}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepText}>{step.description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
