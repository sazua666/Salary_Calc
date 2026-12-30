import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Calculator } from "@/components/calculator/Calculator";
import { CountryLinks } from "@/components/countries/CountryLinks";
import { JsonLd } from "@/components/layout/JsonLd";
import { PageHeader, PageShell, SectionHeading } from "@/components/layout/PageShell";
import { site } from "@/lib/site";

const reasons = [
  { title: "Official tax rules", text: "See the government source, year, and version of the tax rules used for each estimate." },
  { title: "Transparent breakdown", text: "Every deduction is itemised. You see income tax, social contributions, and employee PF as separate lines." },
  { title: "Tax-year aware", text: "The calculator opens on the tax year in effect today, and you can switch to any other published year." },
];

const guides = [
  { href: "/countries", title: "Countries and tax systems", text: "See the main tax rules for India, the US, and the UK, and how much of a salary you keep at different levels." },
  { href: "/how-it-works", title: "How it works", text: "Understand progressive tax brackets, the difference between CTC and take-home, and every step of the calculation." },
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
      <PageHeader title="Your CTC isn’t your take-home. See what you actually keep.">
        Calculate your after-tax salary, deductions, contributions, and monthly take-home pay across India, the US, and the UK.
      </PageHeader>
      <Calculator quick />

      <section className="grid gap-x-10 gap-y-8 pt-16 md:grid-cols-3">
        {reasons.map(({ title, text }) => (
          <div key={title} className="border-t border-text-primary pt-4">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-text-secondary">{text}</p>
          </div>
        ))}
      </section>

      <section className="pt-16">
        <SectionHeading title="Salary calculators by country" />
        <CountryLinks />
      </section>

      <section className="pt-16">
        <SectionHeading title="Explore more" />
        <div className="grid gap-5 md:grid-cols-2">
          {guides.map(({ href, title, text }) => (
            <Link key={href} href={href} className="panel flex items-center gap-4 p-6 transition-colors hover:border-border-strong">
              <span>
                <span className="block text-lg font-semibold">{title}</span>
                <span className="mt-1 block text-text-secondary">{text}</span>
              </span>
              <ChevronRight size={20} aria-hidden="true" className="ml-auto shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
