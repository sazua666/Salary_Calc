import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | SalaryCalc", robots: { index: false } };

export default function NotFound() {
  return (
    <PageShell>
      <PageHeader eyebrow="Error 404" title="This page" accent="doesn’t exist.">
        The address may be mistyped, or the page may have moved. Use the menu above, or start from the calculator.
      </PageHeader>
      <p className="flex flex-wrap justify-center gap-3">
        <Link href="/salary-calculator" className={buttonClass()}>Open the calculator</Link>
        <Link href="/" className={buttonClass("outline")}>Go to the home page</Link>
      </p>
    </PageShell>
  );
}
