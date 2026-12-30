"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  if (!mounted) return <div className="size-11" />;

  // The icon shows the theme you switch to, as the label says.
  const next = resolvedTheme === "dark" ? "light" : "dark";
  const Icon = next === "light" ? Sun : Moon;
  return (
    <button type="button" onClick={() => setTheme(next)} aria-label={"Switch to " + next + " theme"}
      className="flex size-11 items-center justify-center rounded-md transition-colors hover:bg-elevated">
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
