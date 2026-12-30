import { countries } from "@/tax/engine/schemas";
import type { Country } from "@/tax/engine/types";

export function moneyFor(country: Country, value: number) {
  const { currency, locale } = countries[country];
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
}

export function savedDate(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone }).format(new Date(iso));
}
