import * as React from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "border border-transparent bg-primary font-semibold text-on-primary hover:opacity-85",
  outline: "border border-border-strong text-text-primary hover:bg-elevated",
  tint: "border border-transparent bg-elevated text-text-primary hover:border-border-strong",
};

export function buttonClass(variant: keyof typeof variants = "default", className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md px-5 text-sm font-medium transition-[background-color,border-color,opacity] disabled:pointer-events-none disabled:opacity-50",
    variants[variant], className,
  );
}

export function Button({ className, variant, ...props }: React.ComponentProps<"button"> & { variant?: keyof typeof variants }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
