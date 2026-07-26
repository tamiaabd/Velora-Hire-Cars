import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  icon: LucideIcon;
  label?: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

export function Icon({ icon: Glyph, label, size = "md", className, ...props }: IconProps) {
  return (
    <Glyph
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn("shrink-0", sizes[size], className)}
      role={label ? "img" : undefined}
      strokeWidth={1.75}
      {...props}
    />
  );
}
