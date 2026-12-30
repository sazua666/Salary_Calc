"use client";

import { useEffect, useState } from "react";

export function LiveDateTime() {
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
    return <p>Loading local time…</p>;
  }

  return (
    <p>Local time: {timeStr}</p>
  );
}
