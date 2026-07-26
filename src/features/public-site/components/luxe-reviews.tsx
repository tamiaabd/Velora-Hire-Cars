"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { IconButton } from "@/design-system/primitives";
import { CUSTOMER_REVIEWS, REVIEWS_RATING } from "@/features/public-site/data/luxe-homepage-data";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

function Stars({ count }: { count: number }) {
  return (
    <span className={styles.reviewsStars} aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }, (_, i) => (
        <Star key={i} size={15} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      ))}
    </span>
  );
}

/**
 * "Customer reviews" — rating summary + single-review carousel.
 * SAMPLE DATA — replace in luxe-homepage-data.ts before launch.
 */
export function LuxeReviews() {
  const [index, setIndex] = useState(0);
  const review = CUSTOMER_REVIEWS[index];

  function move(direction: 1 | -1) {
    setIndex((current) => (current + direction + CUSTOMER_REVIEWS.length) % CUSTOMER_REVIEWS.length);
  }

  return (
    <div className={styles.panel} id="reviews">
      <h2 className={styles.panelTitle}>Customer reviews</h2>

      <div className={styles.reviewsScore}>
        <span className={styles.reviewsScoreValue}>{REVIEWS_RATING.score}</span>
        <span className={styles.reviewsScoreMeta}>
          <Stars count={5} />
          <span>From {REVIEWS_RATING.countLabel} reviews</span>
        </span>
      </div>

      <figure className={styles.reviewCard}>
        <blockquote className={styles.reviewQuote}>“{review.quote}”</blockquote>
        <figcaption className={styles.reviewAuthorRow}>
          <span className={styles.reviewAuthor}>
            <span className={styles.reviewAvatar} aria-hidden="true">
              {review.author.charAt(0)}
            </span>
            {review.author}
          </span>
          <Stars count={review.rating} />
        </figcaption>
      </figure>

      <div className={styles.reviewsControls}>
        <span className={styles.reviewsDots}>
          {CUSTOMER_REVIEWS.map((item, i) => (
            <button
              key={item.author}
              type="button"
              className={styles.reviewsDot}
              data-active={i === index}
              aria-label={`Show review ${i + 1}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </span>
        <span className={styles.reviewsArrows}>
          <IconButton label="Previous review" icon={ChevronLeft} onClick={() => move(-1)} />
          <IconButton label="Next review" icon={ChevronRight} onClick={() => move(1)} />
        </span>
      </div>
    </div>
  );
}
