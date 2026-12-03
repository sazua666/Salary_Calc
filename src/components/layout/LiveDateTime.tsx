"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function LiveDateTime({ className }: { className?: string }) {
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format: 16 Sep 2026 · 4:42 PM IST
      const datePart = new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(now);
      
      const timePart = new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(now);

      setTimeStr(`${datePart} · ${timePart}`);
    };

    const initial = setTimeout(updateTime, 0);
    const interval = setInterval(updateTime, 60000); // update every minute
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, []);

  if (!timeStr) {
    return <div className={cn("text-sm text-[var(--text-muted)]", className)}>Loading local time...</div>;
  }

  return (
    <div className={cn("text-sm text-[var(--text-muted)]", className)}>
      Local time: <br className="md:hidden" /> {timeStr}
    </div>
  );
}
