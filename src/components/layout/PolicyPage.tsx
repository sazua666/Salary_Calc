import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell } from "./PageShell";

export function PolicyPage({ eyebrow, title, accent, intro, effective, sections }: {
  eyebrow: string; title: string; accent: string; intro: ReactNode; effective: string; sections: { title: string; body: string }[];
}) {
  return (
    <PageShell>
      <PageHeader eyebrow={eyebrow} title={title} accent={accent}>{intro}</PageHeader>
      <Card className="mx-auto max-w-3xl p-6 sm:p-9">
        <p className="text-sm text-text-secondary">Effective date: {effective}</p>
        {sections.map((section) => (
          <section key={section.title} className="mt-7 border-t border-border-subtle pt-7">
            <h2 className="text-lg font-semibold">{section.title}</h2>
            <p className="mt-2 leading-relaxed text-text-secondary">{section.body}</p>
          </section>
        ))}
      </Card>
    </PageShell>
  );
}
