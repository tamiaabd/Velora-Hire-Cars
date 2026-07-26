import { Plus } from "lucide-react";
import type { CompanyArticle, CompanySectionIntro } from "@/features/company-content/types";
import styles from "@/features/public-site/components/public-homepage.module.css";

interface JourneyNotesProps {
  articles: CompanyArticle[];
  intro: CompanySectionIntro;
}

export function JourneyNotes({ articles, intro }: JourneyNotesProps) {
  if (articles.length === 0) return null;

  return (
    <section id="journey-notes" className={styles.section} aria-labelledby="notes-title">
      <div className={styles.container}>
        <header className={styles.sectionHeader}>
          <p className={styles.eyebrow}>{intro.eyebrow}</p>
          <h2 id="notes-title" className={styles.sectionTitle}>
            {intro.title}
          </h2>
          {intro.description ? <p className={styles.sectionDescription}>{intro.description}</p> : null}
        </header>

        <div className={styles.notesList}>
          {articles.map((article) => (
            <details className={styles.note} key={article.id}>
              <summary className={styles.notesSummary}>
                <span>
                  <span className={styles.noteTitle} role="heading" aria-level={3}>
                    {article.title}
                  </span>
                  <span className={styles.noteMeta}>
                    {article.category}
                    {article.readTime ? ` · ${article.readTime}` : ""}
                  </span>
                </span>
                <span className={styles.noteToggle} aria-hidden="true">
                  <Plus size={18} strokeWidth={1.8} />
                </span>
              </summary>
              <div className={styles.noteBody}>
                {article.body.split(/\n\s*\n/).map((paragraph, index) => (
                  <p key={`${article.id}-${index}`}>{paragraph}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
