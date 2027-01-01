import { countries } from "./engine/schemas";
import type { Country, TaxProfile, TaxRuleSet } from "./engine/types";

export const notModelled: Record<Country, string> = {
  india: "Covers a resident under 60 with salary income only. Other old-regime deductions, such as 80D, LTA and home-loan interest, are not included.",
  usa: "Uses one earner’s wages. State and city taxes, credits, health insurance and retirement-plan contributions are not included.",
  uk: "Pension contributions, salary sacrifice and student loans are not included and can change your actual pay.",
};

/** Plain-language facts read from the published rules, so they change when a new tax year or version goes live. */
export function countryFacts(rule: TaxRuleSet): string[] {
  const { currency, locale } = countries[rule.country];
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  const percent = (value: number) => new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 }).format(value);
  const { profiles, payroll } = rule.settings;
  const allowance = (profile: TaxProfile) => money(profiles[profile]?.allowance ?? 0);
  const rates = (profile: TaxProfile) => (rule.brackets[profile] ?? []).map((band) => band.rate).filter((rate) => rate > 0);
  const range = (profile: TaxProfile) => percent(Math.min(...rates(profile))) + " to " + percent(Math.max(...rates(profile)));

  if (payroll.kind === "india") {
    const { new: current, old } = profiles;
    const stateTaxes = rule.professionalTax?.flatMap(({ slabs }) => slabs.map(({ tax }) => tax));
    return [
      range("new") === range("old") ? "Tax slabs from " + range("new") + " in both regimes."
        : "Tax slabs from " + range("new") + " (new) or " + range("old") + " (old).",
      "Standard deduction: " + allowance("new") + " (new) or " + allowance("old") + " (old).",
      ...(current?.rebate ? ["New regime: no income tax on taxable income up to " + money(current.rebate.threshold) + ", after the rebate."] : []),
      ...(old?.section80CLimit ? ["Old regime: 80C deduction up to " + money(old.section80CLimit) + (old.hra ? ", plus the HRA exemption." : ".")] : []),
      ...(current?.cess ? ["Health and education cess of " + percent(current.cess) + ", plus surcharge on high incomes."] : []),
      "Employee PF of " + percent(payroll.employeePfRate) + " when you enter PF-eligible wages.",
      ...(stateTaxes ? ["Professional tax of up to " + money(Math.max(...stateTaxes)) + " a year, depending on the state you work in."] : []),
    ];
  }
  if (payroll.kind === "usa") {
    return [
      rates("single").length + " federal income-tax brackets, " + range("single") + ".",
      "Standard deduction: " + allowance("single") + " single, " + allowance("joint") + " married filing jointly.",
      "Social Security: " + percent(payroll.socialSecurityRate) + " on wages up to " + money(payroll.socialSecurityCap) + ".",
      "Medicare: " + percent(payroll.medicareRate) + ", plus " + percent(payroll.additionalMedicareRate) + " on high wages, depending on filing status.",
    ];
  }
  return [
    "Personal Allowance: " + allowance("standard") + ", reduced once income passes " + money(payroll.taperStart) + ".",
    "England, Wales and Northern Ireland: " + rates("standard").map(percent).join(", ") + " bands.",
    "Scotland: its own " + rates("scotland").length + " bands, " + range("scotland") + ".",
    "National Insurance: " + percent(payroll.niMainRate) + " from " + money(payroll.niThreshold) + " to " + money(payroll.niUpperLimit) +
      ", then " + percent(payroll.niUpperRate) + ".",
  ];
}
