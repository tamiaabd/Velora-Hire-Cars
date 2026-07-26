"use client";

import { useState } from "react";
import { CarFront } from "lucide-react";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

interface FleetTileImageProps {
  src: string;
  alt: string;
}

/**
 * Fleet vehicle photo with a graceful fallback — until scripts/slice-fleet-grid.mjs
 * has produced the per-vehicle images, tiles render a gold car glyph instead of a
 * broken image.
 */
export function FleetTileImage({ src, alt }: FleetTileImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={styles.fleetTileFallback} role="img" aria-label={alt}>
        <CarFront size={40} strokeWidth={1.2} aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      width={800}
      height={500}
      onError={() => setFailed(true)}
    />
  );
}
