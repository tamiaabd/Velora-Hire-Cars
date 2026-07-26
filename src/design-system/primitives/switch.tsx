"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

export interface SwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  invalid?: boolean;
}

export const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(({ className, invalid, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    aria-invalid={invalid || undefined}
    className={cn(
      "peer relative inline-flex h-11 w-12 shrink-0 cursor-pointer items-center border-0 bg-transparent p-0 outline-none before:pointer-events-none before:absolute before:left-0 before:top-1/2 before:h-7 before:w-12 before:-translate-y-1/2 before:rounded-full before:bg-[var(--ds-color-border-strong)] before:transition-colors before:duration-[var(--ds-motion-fast)] focus-visible:shadow-[var(--ds-shadow-focus)] disabled:cursor-not-allowed disabled:before:bg-[var(--ds-color-disabled)] data-[state=checked]:before:bg-[var(--ds-color-brand)] aria-[invalid=true]:before:bg-[var(--ds-color-danger)]",
      className,
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb className="pointer-events-none absolute left-1 top-1/2 block h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow-[var(--ds-shadow-sm)] transition-transform duration-[var(--ds-motion-fast)] data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0 motion-reduce:transition-none" />
  </SwitchPrimitive.Root>
));

Switch.displayName = SwitchPrimitive.Root.displayName;
