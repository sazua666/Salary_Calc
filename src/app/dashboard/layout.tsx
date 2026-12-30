import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "Calculation history | SalaryCalc", robots: { index: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <PageShell className="max-w-6xl space-y-6 pt-10 sm:pt-14">{children}</PageShell>;
}
