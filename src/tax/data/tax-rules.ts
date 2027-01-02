import type { ProfileSettings, TaxBracket, TaxConfigurationInput } from "@/tax/engine/types";
import { professionalTax } from "./professional-tax";

function bands(upperBounds: number[], rates: number[]): TaxBracket[] {
  return rates.map((rate, index) => ({
    min: index ? upperBounds[index - 1] : 0,
    max: upperBounds[index] ?? null,
    rate,
  }));
}

const indiaSurcharge = [
  { threshold: 5_000_000, rate: 0.1 },
  { threshold: 10_000_000, rate: 0.15 },
  { threshold: 20_000_000, rate: 0.25 },
];
// Annual PF wage ceilings. It rose from 15,000 to 25,000 a month on 17 September 2026 (S.O. 5109(E)).
// 2026-27 uses the current ceiling for a full year. Checked 2026-12-30:
// https://www.pib.gov.in/PressReleasePage.aspx?PRID=2311968
const indiaPayroll = (pfAnnualCap: number) => ({ kind: "india" as const, employeePfRate: 0.12, employerPfRate: 0.12, pfAnnualCap });
type RentCity = NonNullable<ProfileSettings["hra"]>["higherRateCities"][number];
// Old-regime reliefs, checked 2026-12-31. The 80C limit is 1,50,000 in both years:
// 2025-26: https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1
// 2026-27 (section 123 and Schedule XV, which list employee PF): https://www.incometaxindia.gov.in/w/section-123-96
// HRA is exempt up to the least of the allowance, rent above 10% of basic pay and DA, or 50% / 40% of basic pay and DA:
// 2025-26 (section 10(13A), rule 2A): https://wm.incometaxindia.gov.in/web/guest/w/allowances-allowable-to-tax-payer
// 2026-27 (rule 279, which adds four cities to the 50% list): https://wm.incometaxindia.gov.in/web/guest/w/rule-279-1
const metros: RentCity[] = ["mumbai", "delhi", "kolkata", "chennai"];
const indiaProfiles = (higherRateCities: RentCity[]): TaxConfigurationInput["settings"]["profiles"] => ({
  new: { allowance: 75000, rebate: { threshold: 1200000, limit: 60000, marginalRelief: true }, cess: 0.04, surcharge: indiaSurcharge },
  old: { allowance: 50000, rebate: { threshold: 500000, limit: 12500, marginalRelief: false }, cess: 0.04,
    surcharge: [...indiaSurcharge, { threshold: 50_000_000, rate: 0.37 }],
    section80CLimit: 150000, hra: { higherRateCities, higherRate: 0.5, otherRate: 0.4, rentOffsetRate: 0.1 } },
});
const indiaRules: TaxConfigurationInput = {
  country: "india",
  taxYear: "2026-27",
  sourceName: "India Income Tax Department",
  sourceUrl: "https://www.incometaxindia.gov.in/documents/d/guest/income_tax_act_2025_as_amended_by_fa_act_2026-pdf",
  effectiveFrom: "2026-04-01",
  lastReviewed: "2026-12-03",
  settings: {
    profiles: indiaProfiles([...metros, "bengaluru", "hyderabad", "pune", "ahmedabad"]),
    payroll: indiaPayroll(300000),
  },
  brackets: {
    new: bands([400000, 800000, 1200000, 1600000, 2000000, 2400000], [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3]),
    old: bands([250000, 500000, 1000000], [0, 0.05, 0.2, 0.3]),
  },
  professionalTax: professionalTax["2026-27"],
};

const federalRates = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
const usaFigures = {
  "2025": {
    sourceUrl: "https://www.irs.gov/irb/2024-45_IRB", lastReviewed: "2026-12-03", socialSecurityCap: 176100,
    allowance: { single: 15750, joint: 31500, separate: 15750, head: 23625 },
    bands: {
      single: [11925, 48475, 103350, 197300, 250525, 626350],
      joint: [23850, 96950, 206700, 394600, 501050, 751600],
      separate: [11925, 48475, 103350, 197300, 250525, 375800],
      head: [17000, 64850, 103350, 197300, 250500, 626350],
    },
  },
  "2026": {
    sourceUrl: "https://www.irs.gov/irb/2025-45_IRB", lastReviewed: "2026-12-03", socialSecurityCap: 184500,
    allowance: { single: 16100, joint: 32200, separate: 16100, head: 24150 },
    bands: {
      single: [12400, 50400, 105700, 201775, 256225, 640600],
      joint: [24800, 100800, 211400, 403550, 512450, 768700],
      separate: [12400, 50400, 105700, 201775, 256225, 384350],
      head: [17700, 67450, 105700, 201750, 256200, 640600],
    },
  },
  // Rev. Proc. 2026-35, sections 4.01 and 4.15. Wage base: SSA notice, Federal Register document 2026-21796.
  "2027": {
    sourceUrl: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf", lastReviewed: "2026-12-30", socialSecurityCap: 192300,
    allowance: { single: 16600, joint: 33200, separate: 16600, head: 24925 },
    bands: {
      single: [12800, 52025, 109125, 208325, 264550, 661375],
      joint: [25600, 104050, 218250, 416650, 529100, 793650],
      separate: [12800, 52025, 109125, 208325, 264550, 396825],
      head: [18250, 69650, 109100, 208300, 264550, 661350],
    },
  },
};
function usaRules(year: keyof typeof usaFigures): TaxConfigurationInput {
  const { sourceUrl, lastReviewed, socialSecurityCap, allowance, bands: limits } = usaFigures[year];
  return {
    country: "usa",
    taxYear: year,
    sourceName: "Internal Revenue Service",
    sourceUrl,
    effectiveFrom: year + "-01-01",
    lastReviewed,
    settings: {
      profiles: {
        single: { allowance: allowance.single, additionalMedicareThreshold: 200000 },
        joint: { allowance: allowance.joint, additionalMedicareThreshold: 250000 },
        separate: { allowance: allowance.separate, additionalMedicareThreshold: 125000 },
        head: { allowance: allowance.head, additionalMedicareThreshold: 200000 },
      },
      payroll: { kind: "usa", socialSecurityRate: 0.062, socialSecurityCap, medicareRate: 0.0145, additionalMedicareRate: 0.009 },
    },
    brackets: {
      single: bands(limits.single, federalRates),
      joint: bands(limits.joint, federalRates),
      separate: bands(limits.separate, federalRates),
      head: bands(limits.head, federalRates),
    },
  };
}

function ukRules(year: "2025-26" | "2026-27"): TaxConfigurationInput {
  return {
    country: "uk",
    taxYear: year,
    sourceName: "HM Revenue & Customs",
    sourceUrl: year === "2026-27" ? "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027"
      : "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2025-to-2026",
    effectiveFrom: year.slice(0, 4) + "-04-06",
    lastReviewed: "2026-12-03",
    settings: {
      profiles: { standard: { allowance: 12570 }, scotland: { allowance: 12570 } },
      payroll: { kind: "uk", taperStart: 100000, taperRate: 0.5, niThreshold: 12570, niUpperLimit: 50270, niMainRate: 0.08, niUpperRate: 0.02 },
    },
    brackets: {
      standard: bands([37700, 125140], [0.2, 0.4, 0.45]),
      scotland: bands(year === "2026-27" ? [3967, 16956, 31092, 62430, 125140] : [2827, 14921, 31092, 62430, 125140],
        [0.19, 0.2, 0.21, 0.42, 0.45, 0.48]),
    },
  };
}

export const seedConfigurations: TaxConfigurationInput[] = [
  indiaRules,
  {
    ...indiaRules,
    taxYear: "2025-26", effectiveFrom: "2025-04-01",
    sourceUrl: "https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1",
    settings: { profiles: indiaProfiles(metros), payroll: indiaPayroll(180000) },
    professionalTax: professionalTax["2025-26"],
  },
  usaRules("2027"), usaRules("2026"), usaRules("2025"), ukRules("2026-27"), ukRules("2025-26"),
];
