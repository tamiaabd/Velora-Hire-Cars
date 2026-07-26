"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function WebsiteRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/");
  }, [router]);

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-[var(--ds-color-canvas)] px-4 text-center">
      <p className="text-sm font-semibold text-[var(--ds-color-foreground-muted)]">
        Taking you to the Velora homepage…
      </p>
    </main>
  );
}
