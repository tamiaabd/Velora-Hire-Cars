import * as React from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const messageVariants = cva("flex items-start gap-2 text-sm leading-5", {
  variants: {
    tone: {
      help: "text-[var(--ds-color-foreground-muted)]",
      error: "text-[var(--ds-color-danger)]",
      success: "text-[var(--ds-color-success)]",
    },
  },
  defaultVariants: { tone: "help" },
});

const icons = { help: Info, error: AlertCircle, success: CheckCircle2 };

export interface FieldMessageProps
  extends React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof messageVariants> {
  showIcon?: boolean;
}

export function FieldMessage({
  children,
  className,
  tone = "help",
  showIcon = false,
  ...props
}: FieldMessageProps) {
  const MessageIcon = icons[tone ?? "help"];
  return (
    <p
      className={cn(messageVariants({ tone }), className)}
      role={tone === "error" ? "alert" : undefined}
      {...props}
    >
      {showIcon ? <MessageIcon aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> : null}
      <span>{children}</span>
    </p>
  );
}
