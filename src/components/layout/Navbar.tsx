"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, CircleQuestionMark, Globe, History, Menu, X } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/salary-calculator", label: "Calculator", icon: Calculator },
  { href: "/countries", label: "Countries", icon: Globe },
  { href: "/how-it-works", label: "How It Works", icon: CircleQuestionMark },
];

export function Navbar() {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const inHistory = path.startsWith("/dashboard");

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const navLinks = links.map(({ href, label, icon: Icon }) => (
    // Loaded in full ahead of the click. By default Next.js skips pages that the server renders per visit.
    <Link key={href} href={href} prefetch aria-current={path === href ? "page" : undefined} onClick={() => setMenuOpen(false)}
      className={cn("flex min-h-11 items-center gap-2.5 rounded-full border border-transparent px-4 text-sm font-medium text-text-primary transition-colors hover:bg-elevated",
        path.startsWith(href) && "border-[var(--tint-border)] bg-[image:var(--tint)]")}>
      <Icon size={18} aria-hidden="true" className={path.startsWith(href) ? "text-secondary" : undefined} />
      {label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background/80 backdrop-blur-md">
      {/* Focus moves without changing the address, which may hold a shared calculation after the #. */}
      <a href="#main-content" className={buttonClass("default", "fixed left-4 top-3 z-10 -translate-y-24 focus:translate-y-0")}
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}>
        Skip to main content
      </a>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid min-h-[4.5rem] grid-cols-[1fr_auto] items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" prefetch className="inline-flex min-h-11 items-center justify-self-start"><Logo /></Link>
          <nav aria-label="Main navigation" className="hidden rounded-full border border-[var(--glass-border)] bg-elevated/40 p-1 md:flex">{navLinks}</nav>
          <div className="flex items-center gap-2 justify-self-end sm:gap-3">
            <ThemeToggle />
            <Link href="/dashboard" prefetch aria-current={path === "/dashboard" ? "page" : undefined} className={buttonClass(inHistory ? "default" : "tint", "hidden md:inline-flex")}>
              <History size={18} aria-hidden="true" /> History
            </Link>
            <button ref={menuButton} type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)}
              className="flex size-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-elevated/50 transition-colors hover:bg-elevated md:hidden">
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <nav id="mobile-navigation" aria-label="Mobile navigation" hidden={!menuOpen} className="border-t border-border-subtle py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks}
            <Link href="/dashboard" prefetch onClick={() => setMenuOpen(false)} aria-current={path === "/dashboard" ? "page" : undefined}
              className={buttonClass(inHistory ? "default" : "tint", "mt-2")}>
              <History size={18} aria-hidden="true" /> History
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
