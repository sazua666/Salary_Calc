"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};
const shape = "size-11 rounded-full border border-[var(--glass-border)] bg-elevated/50";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  if (!mounted) return <div className={shape} />;

  const isDark = resolvedTheme === "dark";
  const Icon = isDark ? Moon : Sun;
  return (
    <button type="button" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label={"Switch to " + (isDark ? "light" : "dark") + " theme"}
      className={shape + " flex items-center justify-center transition-colors hover:bg-elevated"}>
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
