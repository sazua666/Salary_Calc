"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/salary-calculator", label: "Calculator" },
  { href: "/countries", label: "Countries" },
  { href: "/how-it-works", label: "How it works" },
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

  const navLinks = links.map(({ href, label }) => (
    // Loaded in full ahead of the click. By default Next.js skips pages that the server renders per visit.
    <Link key={href} href={href} prefetch aria-current={path === href ? "page" : undefined} onClick={() => setMenuOpen(false)}
      className={cn("-mb-px flex min-h-12 items-center border-b-2 border-transparent text-sm font-medium text-text-secondary transition-colors hover:text-text-primary md:min-h-16",
        path.startsWith(href) && "border-primary text-text-primary")}>
      {label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background">
      {/* Focus moves without changing the address, which may hold a shared calculation after the #. */}
      <a href="#main-content" className={buttonClass("default", "fixed left-4 top-3 z-10 -translate-y-24 focus:translate-y-0")}
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}>
        Skip to main content
      </a>
      <div className="mx-auto flex min-h-16 max-w-page items-center gap-3 px-4 sm:px-6">
        <Link href="/" prefetch className="inline-flex min-h-11 items-center"><Logo /></Link>
        <nav aria-label="Main navigation" className="ml-8 hidden gap-7 md:flex">{navLinks}</nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link href="/dashboard" prefetch aria-current={path === "/dashboard" ? "page" : undefined} className={buttonClass(inHistory ? "default" : "outline", "hidden md:inline-flex")}>History</Link>
          <button ref={menuButton} type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen((open) => !open)}
            className="flex size-11 items-center justify-center rounded-md transition-colors hover:bg-elevated md:hidden">
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav id="mobile-navigation" aria-label="Mobile navigation" hidden={!menuOpen} className="border-t border-border-subtle px-4 pb-4 pt-1 sm:px-6 md:hidden">
        {navLinks}
        <Link href="/dashboard" prefetch onClick={() => setMenuOpen(false)} aria-current={path === "/dashboard" ? "page" : undefined}
          className={buttonClass(inHistory ? "default" : "outline", "mt-4 flex")}>History</Link>
      </nav>
    </header>
  );
}
