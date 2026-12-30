"use client";

import { useLiveVisitorCount } from "@/hooks/useLiveVisitorCount";
import { cn } from "@/lib/utils";

/** Stays blank until there is a count to show, then fades in, so the footer never flashes a connecting message. */
export function LiveVisitorCount() {
  const { count, isConnected, error } = useLiveVisitorCount();
  const live = isConnected && !error;
  return (
    <p className={cn("flex min-h-6 items-center gap-2.5 opacity-0 transition-opacity duration-300", (count > 0 || error) && "opacity-100")}>
      <span aria-hidden="true" className={cn("size-2 rounded-full transition-colors", live ? "bg-primary" : "bg-border-strong")} />
      {count > 0 ? count.toLocaleString() + " live " + (count === 1 ? "visitor" : "visitors") : error && "Visitor count unavailable"}
    </p>
  );
}
