import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a question, a correction or an idea about the SalaryCalc salary calculators for India, the US and the UK.",
};

export default function ContactPage() {
  return (
    <PageShell>
      <PageHeader title="Get in touch">Ask a question, report a wrong figure or suggest an improvement. Your message goes straight to the person who built SalaryCalc.</PageHeader>
      <Card className="max-w-3xl p-6 sm:p-9"><ContactForm /></Card>
    </PageShell>
  );
}
