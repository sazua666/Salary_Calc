import Link from "next/link";
import { BookOpen, CalendarDays, ChevronRight, Globe, Landmark, ListChecks } from "lucide-react";
import { Calculator } from "@/components/calculator/Calculator";
import { CountryLinks } from "@/components/countries/CountryLinks";
import { JsonLd } from "@/components/layout/JsonLd";
import { PageHeader, PageShell, SectionHeading } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/card";
import { site } from "@/lib/site";

const reasons = [
  { icon: Landmark, title: "Official tax rules", text: "See the government source, year, and version of the tax rules used for each estimate." },
  { icon: ListChecks, title: "Transparent breakdown", text: "Every deduction is itemised. You see income tax, social contributions, and employee PF as separate lines." },
  { icon: CalendarDays, title: "Tax-year aware", text: "The calculator opens on the tax year in effect today, and you can switch to any other published year." },
];

const guides = [
  { href: "/countries", icon: Globe, title: "Countries and tax systems", text: "See the main tax rules for India, the US, and the UK, and how much of a salary you keep at different levels." },
  { href: "/how-it-works", icon: BookOpen, title: "How it works", text: "Understand progressive tax brackets, the difference between CTC and take-home, and every step of the calculation." },
];

const { name, url, description } = site;

export default function Home() {
  return (
    <PageShell>
      <JsonLd data={{ "@graph": [
        { "@type": "WebSite", name, url: url + "/", description, inLanguage: "en" },
        {
          "@type": "WebApplication", name, url: url + "/salary-calculator", description, applicationCategory: "FinanceApplication",
          operatingSystem: "Any", offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
        },
      ] }} />
      <PageHeader eyebrow="Global salary calculator" accent="See what you actually keep."
        title={<>Your CTC isn’t your <span className="whitespace-nowrap">take-home.</span></>}>
        Calculate your after-tax salary, deductions, contributions, and monthly take-home pay across India, the US, and the UK.
      </PageHeader>
      <Calculator quick />

      <section className="mx-auto grid max-w-6xl gap-5 pt-16 md:grid-cols-3">
        {reasons.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="p-6">
            <span className="icon-badge"><Icon size={22} aria-hidden="true" /></span>
            <h2 className="mt-4 text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-text-secondary">{text}</p>
          </Card>
        ))}
      </section>

      <section className="mx-auto max-w-6xl pt-16">
        <SectionHeading title="Salary calculators by country" />
        <CountryLinks />
      </section>

      <section className="mx-auto max-w-6xl pt-16">
        <SectionHeading title="Explore more" />
        <div className="grid gap-5 md:grid-cols-2">
          {guides.map(({ href, icon: Icon, title, text }) => (
            <Link key={href} href={href} className="glass-card flex items-center gap-4 p-6 transition-colors hover:border-secondary">
              <span className="icon-badge"><Icon size={22} aria-hidden="true" /></span>
              <span>
                <span className="block text-lg font-semibold">{title}</span>
                <span className="mt-1 block text-text-secondary">{text}</span>
              </span>
              <ChevronRight size={20} aria-hidden="true" className="ml-auto shrink-0 text-secondary" />
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
