import type { CompanyProcessStep } from "@/features/company-content/types";
import styles from "@/features/public-site/components/public-homepage.module.css";

interface RequestJourneyProps {
  steps: CompanyProcessStep[];
}

export function RequestJourney({ steps }: RequestJourneyProps) {
  if (steps.length === 0) return null;

  return (
    <section
      id="how-booking-works"
      className={`${styles.section} ${styles.contrastSection}`}
      aria-labelledby="process-title"
    >
      <div className={styles.container}>
        <header className={styles.sectionHeader}>
          <p className={styles.eyebrow}>How the request travels</p>
          <h2 id="process-title" className={styles.sectionTitle}>
            From journey details to dispatch confirmation
          </h2>
        </header>

        <ol className={styles.processList}>
          {steps.map((step, index) => (
            <li className={styles.processItem} key={step.id}>
              <span className={styles.processNode} aria-hidden="true">
                {step.label || String(index + 1)}
              </span>
              <h3 className={styles.processTitle}>{step.title}</h3>
              <p className={styles.processText}>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
