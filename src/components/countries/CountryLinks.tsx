import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Flag } from "@/components/ui/flag";
import type { Country } from "@/tax/engine/types";

const calculators: { country: Country; label: string }[] = [
  { country: "india", label: "India in-hand salary" },
  { country: "usa", label: "US take-home pay" },
  { country: "uk", label: "UK take-home pay" },
];

export function CountryLinks() {
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {calculators.map(({ country, label }) => (
        <li key={country}>
          <Link href={"/salary-calculator/" + country} prefetch className="glass-card flex items-center gap-4 p-5 font-semibold transition-colors hover:border-secondary">
            <Flag country={country} className="h-6 w-9" /> {label}
            <ChevronRight size={20} aria-hidden="true" className="ml-auto shrink-0 text-secondary" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
