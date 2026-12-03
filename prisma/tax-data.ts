import type { TaxBracket, TaxConfigurationInput } from "../src/tax/engine/types";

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
const indiaRules: TaxConfigurationInput = {
  country: "india",
  taxYear: "2026-27",
  sourceName: "India Income Tax Department",
  sourceUrl: "https://www.incometaxindia.gov.in/documents/d/guest/income_tax_act_2025_as_amended_by_fa_act_2026-pdf",
  effectiveFrom: "2026-04-01",
  lastReviewed: "2026-12-03",
  settings: {
    profiles: {
      new: { allowance: 75000, rebate: { threshold: 1200000, limit: 60000, marginalRelief: true }, cess: 0.04, surcharge: indiaSurcharge },
      old: { allowance: 50000, rebate: { threshold: 500000, limit: 12500, marginalRelief: false }, cess: 0.04,
        surcharge: [...indiaSurcharge, { threshold: 50_000_000, rate: 0.37 }] },
    },
    payroll: { kind: "india", employeePfRate: 0.12, employerPfRate: 0.12, pfAnnualCap: 180000 },
  },
  brackets: {
    new: bands([400000, 800000, 1200000, 1600000, 2000000, 2400000], [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3]),
    old: bands([250000, 500000, 1000000], [0, 0.05, 0.2, 0.3]),
  },
};

const federalRates = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
function usaRules(year: "2025" | "2026"): TaxConfigurationInput {
  const current = year === "2026";
  return {
    country: "usa",
    taxYear: year,
    sourceName: "Internal Revenue Service",
    sourceUrl: current ? "https://www.irs.gov/irb/2025-45_IRB" : "https://www.irs.gov/irb/2024-45_IRB",
    effectiveFrom: year + "-01-01",
    lastReviewed: "2026-12-03",
    settings: {
      profiles: {
        single: { allowance: current ? 16100 : 15750, additionalMedicareThreshold: 200000 },
        joint: { allowance: current ? 32200 : 31500, additionalMedicareThreshold: 250000 },
        separate: { allowance: current ? 16100 : 15750, additionalMedicareThreshold: 125000 },
        head: { allowance: current ? 24150 : 23625, additionalMedicareThreshold: 200000 },
      },
      payroll: {
        kind: "usa", socialSecurityRate: 0.062, socialSecurityCap: current ? 184500 : 176100,
        medicareRate: 0.0145, additionalMedicareRate: 0.009,
      },
    },
    brackets: current ? {
      single: bands([12400, 50400, 105700, 201775, 256225, 640600], federalRates),
      joint: bands([24800, 100800, 211400, 403550, 512450, 768700], federalRates),
      separate: bands([12400, 50400, 105700, 201775, 256225, 384350], federalRates),
      head: bands([17700, 67450, 105700, 201750, 256200, 640600], federalRates),
    } : {
      single: bands([11925, 48475, 103350, 197300, 250525, 626350], federalRates),
      joint: bands([23850, 96950, 206700, 394600, 501050, 751600], federalRates),
      separate: bands([11925, 48475, 103350, 197300, 250525, 375800], federalRates),
      head: bands([17000, 64850, 103350, 197300, 250500, 626350], federalRates),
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
  },
  usaRules("2026"), usaRules("2025"), ukRules("2026-27"), ukRules("2025-26"),
];
