import * as React from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "border border-transparent bg-linear-to-b from-primary to-[var(--primary-strong)] font-semibold text-on-primary hover:brightness-110",
  outline: "border border-[var(--glass-border)] bg-elevated/50 text-text-primary hover:bg-elevated",
  tint: "tint-panel hover:brightness-110",
};

export function buttonClass(variant: keyof typeof variants = "default", className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-medium transition-[background-color,filter] disabled:pointer-events-none disabled:opacity-50",
    variants[variant], className,
  );
}

export function Button({ className, variant, ...props }: React.ComponentProps<"button"> & { variant?: keyof typeof variants }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
