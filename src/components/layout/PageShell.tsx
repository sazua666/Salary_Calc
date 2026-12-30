import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" tabIndex={-1} className={cn("mx-auto w-full max-w-7xl flex-1 px-4 pb-20 outline-none sm:px-6", className)}>{children}</main>
      <Footer />
    </div>
  );
}

export function PageHeader({ eyebrow, title, accent, children }: { eyebrow: string; title: ReactNode; accent: string; children: ReactNode }) {
  return (
    <header className="mx-auto max-w-4xl pb-10 pt-12 text-center sm:pt-16">
      <p className="eyebrow">{eyebrow}</p>
      {/* Two inline blocks, so the heading breaks between its two parts before it breaks inside one. */}
      <h1 className="mt-4 text-balance text-[clamp(1.875rem,6.4vw,3.25rem)] font-bold leading-[1.12] tracking-tight">
        <span className="inline-block">{title}</span> <span className="accent-text">{accent}</span>
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-balance text-base text-text-secondary sm:text-lg">{children}</p>
    </header>
  );
}

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      {children && <p className="mt-3 text-balance text-text-secondary">{children}</p>}
    </div>
  );
}
