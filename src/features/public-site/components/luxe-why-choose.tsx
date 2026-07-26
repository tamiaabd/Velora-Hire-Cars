import { Baby, BadgeCheck, Briefcase, CarFront, Clock3, GlassWater, Plane, ShieldCheck } from "lucide-react";
import { WHY_CHOOSE_ITEMS, type WhyChooseItem } from "@/features/public-site/data/luxe-homepage-data";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

const icons: Record<WhyChooseItem["icon"], typeof BadgeCheck> = {
  chauffeur: BadgeCheck,
  car: CarFront,
  flight: Plane,
  water: GlassWater,
  "child-seat": Baby,
  clock: Clock3,
  "fixed-price": ShieldCheck,
  corporate: Briefcase,
};

/** "Why choose Velora" — 8 benefit cards from the approved mockup. */
export function LuxeWhyChoose() {
  return (
    <section className={styles.section} aria-labelledby="why-choose-title">
      <div className={styles.container}>
        <header className={styles.sectionHead}>
          <h2 id="why-choose-title" className={styles.sectionTitle}>
            Why choose Velora
          </h2>
        </header>

        <ul className={styles.whyGrid}>
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = icons[item.icon];
            return (
              <li key={item.title} className={styles.whyCard}>
                <span className={styles.whyIcon} aria-hidden="true">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <h3 className={styles.whyTitle}>{item.title}</h3>
                <p className={styles.whyText}>{item.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
