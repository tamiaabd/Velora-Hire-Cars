"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & { required?: boolean }
>(({ children, className, required, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn("text-sm font-semibold leading-5 text-[var(--ds-color-foreground)]", className)}
    {...props}
  >
    {children}
    {required ? (
      <span aria-hidden className="ml-1 text-[var(--ds-color-danger)]">
        *
      </span>
    ) : null}
  </LabelPrimitive.Root>
));

Label.displayName = "Label";
