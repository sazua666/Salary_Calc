import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" tabIndex={-1} className={cn("mx-auto w-full max-w-page flex-1 px-4 pb-20 outline-none sm:px-6", className)}>{children}</main>
      <Footer />
    </div>
  );
}

export function PageHeader({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <header className="grid gap-x-16 gap-y-4 pb-8 pt-10 split:grid-cols-[1.3fr_1fr] split:items-end sm:pt-14">
      <h1 className="text-balance text-[clamp(2rem,4.6vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.03em]">{title}</h1>
      <p className="max-w-[48ch] text-pretty text-lg text-text-secondary">{children}</p>
    </header>
  );
}

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 max-w-2xl">
      <h2 className="text-balance font-display text-2xl font-medium tracking-[-0.02em] sm:text-[1.75rem]">{title}</h2>
      {children && <p className="mt-3 text-pretty text-text-secondary">{children}</p>}
    </div>
  );
}
