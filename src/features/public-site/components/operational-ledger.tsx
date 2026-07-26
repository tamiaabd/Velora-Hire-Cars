import { ShieldCheck } from "lucide-react";
import type { HomepageOperationalRow } from "@/features/public-site/homepage-view-model";
import styles from "@/features/public-site/components/public-homepage.module.css";

interface OperationalLedgerProps {
  rows: HomepageOperationalRow[];
}

export function OperationalLedger({ rows }: OperationalLedgerProps) {
  return (
    <section className={`${styles.section} ${styles.subtleSection}`} aria-labelledby="operational-title">
      <div className={styles.container}>
        <header className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Operational proof</p>
          <h2 id="operational-title" className={styles.sectionTitle}>
            A clear request from pickup to confirmation
          </h2>
          <p className={styles.sectionDescription}>
            Trip details are sent to the booking service for dispatch review. Vehicle fulfilment
            remains subject to availability and confirmation.
          </p>
        </header>

        <dl className={styles.ledger}>
          {rows.map((row) => (
            <div className={styles.ledgerItem} key={row.id}>
              <dt className={styles.ledgerTerm}>
                {row.authoritative ? (
                  <span className={styles.protectedMark}>
                    <ShieldCheck aria-hidden="true" size={15} />
                    {row.label}
                  </span>
                ) : (
                  row.label
                )}
              </dt>
              <dd className={styles.ledgerValue}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
