import * as React from "react";
import { cn } from "@/lib/utils";

export interface PublicShellProps {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  mainId?: string;
  mainClassName?: string;
  className?: string;
}

export function PublicShell({
  header,
  footer,
  children,
  mainId = "main-content",
  mainClassName,
  className,
}: PublicShellProps) {
  return (
    <div className={cn("flex min-h-screen flex-col bg-[var(--ds-color-canvas)]", className)}>
      <a href={`#${mainId}`} className="ds-skip-link">
        Skip to main content
      </a>
      {header}
      <main id={mainId} tabIndex={-1} className={cn("min-w-0 flex-1 outline-none", mainClassName)}>
        {children}
      </main>
      {footer}
    </div>
  );
}
