import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Button, type ButtonProps } from "./button";

export interface IconButtonProps extends Omit<ButtonProps, "children" | "size" | "aria-label"> {
  icon: LucideIcon;
  label: string;
  size?: "sm" | "md";
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon: Glyph, label, size = "md", ...props }, ref) => (
    <Button ref={ref} aria-label={label} size="icon" {...props}>
      <Glyph aria-hidden className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} strokeWidth={1.75} />
    </Button>
  ),
);

IconButton.displayName = "IconButton";
