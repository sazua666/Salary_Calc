import Link from "next/link";
import { LiveDateTime } from "./LiveDateTime";
import { LiveVisitorCount } from "./LiveVisitorCount";
import { Logo } from "./Logo";

const links = [
  ["/salary-calculator", "Calculator"], ["/salary-calculator/india", "India Calculator"], ["/salary-calculator/usa", "US Calculator"],
  ["/salary-calculator/uk", "UK Calculator"], ["/countries", "Countries"], ["/tax-information", "Tax Information"],
  ["/how-it-works", "How It Works"], ["/privacy", "Privacy"], ["/terms", "Terms"],
];

export function Footer() {
  return (
    <footer className="w-full border-t border-border-subtle bg-background/60 pb-8 pt-10 text-sm text-text-secondary">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 grid gap-8 md:grid-cols-[1.2fr_1.4fr_1fr]">
          <div className="space-y-1 text-base">
            <h2 className="mb-3"><Logo /></h2>
            <p>Know your gross salary.</p>
            <p>Understand every deduction.</p>
            <p>See what actually reaches your bank.</p>
          </div>
          <nav aria-label="Footer navigation" className="columns-2 gap-x-6 self-start text-base">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="flex min-h-11 break-inside-avoid items-center hover:text-primary hover:underline">{label}</Link>
            ))}
          </nav>
          <div className="space-y-3">
            <LiveVisitorCount />
            <LiveDateTime />
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 border-t border-border-subtle pt-6 md:flex-row">
          <div className="shrink-0">
            <p>© SalaryCalc. All rights reserved.</p>
            <p>Created by Subhojit Sarkar.</p>
          </div>
          <p className="max-w-xl md:text-right">
            Salary calculations are estimates for information and planning only. Actual taxes, deductions, payroll calculations and employer benefits may vary.
          </p>
        </div>
      </div>
    </footer>
  );
}
