"use client";

import { useLiveVisitorCount } from "@/hooks/useLiveVisitorCount";
import { cn } from "@/lib/utils";

export function LiveVisitorCount() {
  const { count, isConnected, error } = useLiveVisitorCount();

  let statusText = "Connecting…";
  let statusColor = "bg-warning";
  
  if (error) {
    statusText = "Reconnecting…";
    statusColor = "bg-critical";
  } else if (isConnected) {
    statusText = `${count.toLocaleString()} live ${count === 1 ? "visitor" : "visitors"}`;
    statusColor = "bg-primary";
  }

  return (
    <div className="flex items-center gap-2.5 tabular-nums">
      <span className="relative flex h-2.5 w-2.5">
        {isConnected && !error && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-primary" />
        )}
        <span className={cn("relative inline-flex rounded-full h-2.5 w-2.5", statusColor)} />
      </span>
      <span>{statusText}</span>
    </div>
  );
}
