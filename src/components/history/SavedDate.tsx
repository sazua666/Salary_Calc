"use client";

import { useTimeZone } from "@/hooks/useTimeZone";
import { savedDate } from "@/lib/format-calculation";

export function SavedDate({ iso }: { iso: string }) {
  return savedDate(iso, useTimeZone());
}
