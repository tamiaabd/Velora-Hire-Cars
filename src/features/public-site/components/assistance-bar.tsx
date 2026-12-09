import { Mail, MessageCircle, Phone } from "lucide-react";
import { businessInfo } from "@/features/company-content/business-info";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

interface AssistanceBarProps {
  onPhoneClick?: () => void;
  onWhatsAppClick?: () => void;
  onEmailClick?: () => void;
}

/** "Need assistance?" strip — phone / WhatsApp / email contact tiles. */
export function AssistanceBar({ onPhoneClick, onWhatsAppClick, onEmailClick }: AssistanceBarProps) {
  return (
    <section className={styles.section} aria-labelledby="assistance-title">
      <div className={styles.container}>
        <div className={styles.assistanceBar}>
          <div className={styles.assistanceMedia}>
            <img
              src="/images/home/assistance-car.webp"
              alt="Velora luxury sedan waiting at a hotel entrance"
              decoding="async"
              width={800}
              height={600}
            />
          </div>

          <div className={styles.assistanceIntro}>
            <h2 id="assistance-title" className={styles.assistanceTitle}>
              Need assistance?
            </h2>
            <p className={styles.assistanceText}>
              Our team is available 24/7 to help you plan your perfect journey.
            </p>
          </div>

          <a
            className={styles.assistanceLink}
            href={`tel:${businessInfo.phone}`}
            onClick={onPhoneClick}
          >
            <Phone aria-hidden="true" size={22} strokeWidth={1.6} />
            <span>
              <span className={styles.assistanceLinkValue}>{businessInfo.phoneDisplay}</span>
              <span className={styles.assistanceLinkLabel}>24/7 Bookings</span>
            </span>
          </a>

          {businessInfo.whatsappUrl && (
            <a
              className={styles.assistanceLink}
              href={businessInfo.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onWhatsAppClick}
            >
              <MessageCircle aria-hidden="true" size={22} strokeWidth={1.6} />
              <span>
                <span className={styles.assistanceLinkValue}>Chat on WhatsApp</span>
                <span className={styles.assistanceLinkLabel}>Instant Support</span>
              </span>
            </a>
          )}

          <a
            className={styles.assistanceLink}
            href={`mailto:${businessInfo.email}`}
            onClick={onEmailClick}
          >
            <Mail aria-hidden="true" size={22} strokeWidth={1.6} />
            <span>
              <span className={styles.assistanceLinkValue}>{businessInfo.email}</span>
              <span className={styles.assistanceLinkLabel}>Quick Response</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
