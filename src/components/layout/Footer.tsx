import Link from "next/link";
import { LiveDateTime } from "./LiveDateTime";
import { LiveVisitorCount } from "./LiveVisitorCount";
import { Logo } from "./Logo";

const links = [
  ["/salary-calculator", "Calculator"], ["/salary-calculator/india", "India calculator"], ["/salary-calculator/usa", "US calculator"],
  ["/salary-calculator/uk", "UK calculator"], ["/countries", "Countries"], ["/tax-information", "Tax information"],
  ["/how-it-works", "How it works"], ["/contact", "Contact"], ["/privacy", "Privacy"], ["/terms", "Terms"],
];

export function Footer() {
  return (
    <footer className="border-t border-border-subtle py-10 text-sm text-text-secondary">
      <div className="mx-auto max-w-page px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1.4fr_1fr]">
          <div>
            <h2 className="mb-3"><Logo /></h2>
            <p className="max-w-[32ch]">Know your gross salary, understand every deduction, and see what reaches your bank.</p>
          </div>
          <nav aria-label="Footer navigation" className="columns-2 gap-x-6 self-start md:-mt-2">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="flex min-h-11 break-inside-avoid items-center hover:text-text-primary hover:underline md:min-h-9">{label}</Link>
            ))}
          </nav>
          <div className="space-y-2">
            <LiveVisitorCount />
            <LiveDateTime />
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-border-subtle pt-6 text-text-muted md:flex-row">
          <div className="shrink-0">
            <p>© SalaryCalc. All rights reserved.</p>
            <p>Created by Subhojit Sarkar.</p>
          </div>
          <p className="max-w-[68ch]">
            Salary calculations are estimates for information and planning only. Actual taxes, deductions, payroll calculations and employer benefits may vary.
          </p>
        </div>
      </div>
    </footer>
  );
}
