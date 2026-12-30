import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

/** A payslip whose corner, the tax, has come away from the part you keep. src/app/icon.svg uses the same shapes. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xl font-bold tracking-tight text-text-primary", className)}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-[1.4em] shrink-0">
        <path fill="var(--primary)" d="M7.5 4h7.2a2 2 0 0 1 1.41.59l8.3 8.3a2 2 0 0 1 .59 1.41V26a3.5 3.5 0 0 1-3.5 3.5h-14A3.5 3.5 0 0 1 4 26V7.5A3.5 3.5 0 0 1 7.5 4z" />
        <path fill="var(--chart-usa)" d="M20.2 2.5h5.3a3 3 0 0 1 3 3v5.3a1.2 1.2 0 0 1-2.05.85l-7.1-7.1a1.2 1.2 0 0 1 .85-2.05z" />
        <path stroke="var(--background)" strokeWidth="2.8" strokeLinecap="round" d="M9.5 23.5h10" />
      </svg>
      {site.name}
    </span>
  );
}
