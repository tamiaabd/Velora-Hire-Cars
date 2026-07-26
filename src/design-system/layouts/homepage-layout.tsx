import * as React from "react";
import { cn } from "@/lib/utils";

export interface HomepageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  hero: React.ReactNode;
  children: React.ReactNode;
}

export function HomepageLayout({ hero, children, className, ...props }: HomepageLayoutProps) {
  return (
    <div className={cn("overflow-clip", className)} {...props}>
      {hero}
      <div>{children}</div>
    </div>
  );
}
