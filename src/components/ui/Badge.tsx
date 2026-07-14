import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "primary" | "secondary" | "success" | "warning" | "destructive" | "outline";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  default: "bg-muted text-foreground",
  primary: "bg-primary-50 text-primary-700 border border-primary-100",
  secondary: "bg-secondary-50 text-secondary-700 border border-secondary-100",
  success: "bg-green-50 text-green-700 border border-green-100",
  warning: "bg-amber-50 text-amber-700 border border-amber-100",
  destructive: "bg-red-50 text-red-700 border border-red-100",
  outline: "border border-border text-foreground",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
