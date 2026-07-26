import { BadgeCheck, Calculator, Plane, Users, Accessibility, CalendarClock, Headphones, FileCheck2 } from "lucide-react";
import styles from "@/features/public-site/components/public-homepage.module.css";

/**
 * "Why choose us" — verified benefits only. No invented statistics, ratings,
 * passenger totals, or response-time claims.
 */
const benefits = [
  { icon: BadgeCheck, title: "Licensed booking service", text: "A Point to Point Transport (NSW) Licensed Booking Service Provider." },
  { icon: FileCheck2, title: "Clear request process", text: "Submit a booking request; dispatch confirms availability before the ride." },
  { icon: Calculator, title: "Fare estimation", text: "See an estimated fare before you submit. The server confirms the route and price." },
  { icon: Plane, title: "Airport & local trips", text: "Request Sydney metro and airport journeys from one booking form." },
  { icon: Users, title: "Group vehicle requests", text: "Maxi and 11-seater requests for larger parties and extra luggage." },
  { icon: Accessibility, title: "Accessible travel requests", text: "Request a wheelchair-accessible taxi; availability is confirmed by dispatch." },
  { icon: CalendarClock, title: "Advance bookings", text: "Plan ahead — request a pickup up to 90 days in advance." },
  { icon: Headphones, title: "Direct phone support", text: "Call us for urgent changes or to discuss a journey in detail." },
];

export function WhyChoose() {
  return (
    <section className={styles.section} aria-labelledby="why-title">
      <div className={styles.container}>
        <header className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Why book with us</p>
          <h2 id="why-title" className={styles.sectionTitle}>
            A clear, licensed way to arrange a Sydney taxi
          </h2>
        </header>

        <ul className={styles.benefitGrid}>
          {benefits.map((benefit) => (
            <li key={benefit.title} className={styles.benefitCard}>
              <span className={styles.benefitIcon} aria-hidden="true">
                <benefit.icon size={20} strokeWidth={1.8} />
              </span>
              <h3 className={styles.benefitTitle}>{benefit.title}</h3>
              <p className={styles.benefitText}>{benefit.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
