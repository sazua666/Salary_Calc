import { z } from "zod";

export const countrySchema = z.enum(["india", "usa", "uk"]);
export const taxYearSchema = z.string().regex(/^20\d{2}(?:-\d{2})?$/);
export const recordIdSchema = z.cuid();
export const MAX_AMOUNT = 1_000_000_000;
const money = z.number("Enter a number").min(0, "Amount cannot be negative").max(MAX_AMOUNT, "Amount is too large").refine((value) =>
  Math.abs(value - Math.round(value * 100) / 100) < 1e-9,
  "Use at most two decimal places",
);
const rate = z.number().min(0).max(1).refine((value) =>
  Math.abs(value - Math.round(value * 1_000_000) / 1_000_000) < 1e-12,
  "Use at most six decimal places",
);

export const countries = {
  india: { label: "India", currency: "INR", locale: "en-IN", profiles: ["new", "old"] },
  usa: { label: "United States", currency: "USD", locale: "en-US", profiles: ["single", "joint", "separate", "head"] },
  uk: { label: "United Kingdom", currency: "GBP", locale: "en-GB", profiles: ["standard", "scotland"] },
} as const;
export const profileLabels = {
  new: "New regime",
  old: "Old regime",
  single: "Single",
  joint: "Married filing jointly",
  separate: "Married filing separately",
  head: "Head of household",
  standard: "England, Wales or Northern Ireland",
  scotland: "Scotland",
};
export const profileSchema = z.enum(["new", "old", "single", "joint", "separate", "head", "standard", "scotland"]);

export const rentCities = {
  mumbai: "Mumbai", delhi: "Delhi", kolkata: "Kolkata", chennai: "Chennai",
  bengaluru: "Bengaluru", hyderabad: "Hyderabad", pune: "Pune", ahmedabad: "Ahmedabad",
  other: "Another place",
};
const stateSchema = z.string().trim().min(1).max(60);
export const rentCitySchema = z.enum(["mumbai", "delhi", "kolkata", "chennai", "bengaluru", "hyderabad", "pune", "ahmedabad", "other"]);

function matchesCountryYear(country: z.infer<typeof countrySchema>, year: string): boolean {
  if (country === "usa") return year.length === 4;
  return year.length === 7 && Number(year.slice(0, 4)) + 1 === Number("20" + year.slice(-2));
}

function matchesCountryProfile(country: z.infer<typeof countrySchema>, profile: z.infer<typeof profileSchema>) {
  const supported: readonly string[] = countries[country].profiles;
  return supported.includes(profile);
}

export const calculationInputSchema = z.strictObject({
  country: countrySchema,
  taxYear: taxYearSchema,
  profile: profileSchema,
  salary: money,
  bonus: money.default(0),
  additionalDeductions: money.default(0),
  salaryBasis: z.enum(["gross", "ctc"]).default("gross"),
  pf: z.strictObject({ annualWages: money, capped: z.boolean() }).optional(),
  // Optional so that calculations saved before these fields existed still parse.
  ctcParts: z.strictObject({ gratuity: money.default(0), otherNonCash: money.default(0) }).optional(),
  oldRegime: z.strictObject({
    section80C: money.default(0),
    hraReceived: money.default(0),
    rentPaid: money.default(0),
    basicPay: money.default(0),
    rentCity: rentCitySchema.default("other"),
  }).optional(),
  state: stateSchema.optional(),
  womensRate: z.literal(true).optional(),
}).superRefine((value, ctx) => {
  if (!matchesCountryYear(value.country, value.taxYear)) {
    ctx.addIssue({ code: "custom", path: ["taxYear"], message: "Tax year does not match the country" });
  }
  if (!matchesCountryProfile(value.country, value.profile)) {
    ctx.addIssue({ code: "custom", path: ["profile"], message: "Tax profile does not match the country" });
  }
  if (value.salary + value.bonus > MAX_AMOUNT) {
    ctx.addIssue({ code: "custom", path: ["salary"], message: "Salary and bonus together are too large" });
  }
  if (value.salary >= 0 && value.bonus >= 0 && value.additionalDeductions > value.salary + value.bonus) {
    ctx.addIssue({ code: "custom", path: ["additionalDeductions"], message: "Deductions cannot exceed salary plus bonus" });
  }
  if (value.country !== "india" && (value.pf || value.ctcParts || value.salaryBasis === "ctc")) {
    ctx.addIssue({ code: "custom", path: ["salaryBasis"], message: "CTC and provident fund are available for India" });
  }
  if ((value.state && value.country !== "india") || (value.womensRate && !value.state)) {
    ctx.addIssue({ code: "custom", path: ["state"], message: "Professional tax needs an Indian state" });
  }
  if (value.pf && value.pf.annualWages > value.salary) {
    ctx.addIssue({ code: "custom", path: ["pf"], message: "PF wages must be within the annual base amount" });
  }
  if (value.ctcParts) {
    if (value.salaryBasis !== "ctc") {
      ctx.addIssue({ code: "custom", path: ["salaryBasis"], message: "Gratuity and non-cash parts apply to CTC only" });
    }
    // PF wages are cash pay, so the non-cash parts must fit in the rest of the package.
    if (value.ctcParts.gratuity + value.ctcParts.otherNonCash + (value.pf?.annualWages ?? 0) > value.salary) {
      ctx.addIssue({ code: "custom", path: ["ctcParts"], message: "PF wages, gratuity and non-cash parts together cannot exceed the base CTC" });
    }
  }
  if (value.oldRegime) {
    if (value.profile !== "old") {
      ctx.addIssue({ code: "custom", path: ["profile"], message: "80C and HRA apply to the old regime only" });
    }
    const nonCash = (value.ctcParts?.gratuity ?? 0) + (value.ctcParts?.otherNonCash ?? 0);
    if (value.oldRegime.basicPay + value.oldRegime.hraReceived + nonCash > value.salary) {
      ctx.addIssue({ code: "custom", path: ["oldRegime", value.oldRegime.basicPay > value.oldRegime.hraReceived ? "basicPay" : "hraReceived"],
        message: "Basic pay and HRA together cannot exceed the annual base amount" });
    }
  }
});

const bracketSchema = z.strictObject({ min: money, max: money.nullable(), rate });
const profileSettingsSchema = z.strictObject({
  allowance: money,
  rebate: z.strictObject({ threshold: money, limit: money, marginalRelief: z.boolean() }).optional(),
  cess: rate.optional(),
  surcharge: z.array(z.strictObject({ threshold: money, rate })).max(10).optional(),
  additionalMedicareThreshold: money.optional(),
  // Optional so that rule versions published before these limits existed still parse.
  section80CLimit: money.optional(),
  hra: z.strictObject({
    higherRateCities: z.array(rentCitySchema.exclude(["other"])).min(1),
    higherRate: rate,
    otherRate: rate,
    rentOffsetRate: rate,
  }).optional(),
});

const payrollSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("india"), employeePfRate: rate, employerPfRate: rate, pfAnnualCap: money }),
  z.strictObject({ kind: z.literal("usa"), socialSecurityRate: rate, socialSecurityCap: money, medicareRate: rate, additionalMedicareRate: rate }),
  z.strictObject({ kind: z.literal("uk"), taperStart: money, taperRate: rate, niThreshold: money, niUpperLimit: money, niMainRate: rate, niUpperRate: rate })
    .refine((value) => value.niUpperLimit > value.niThreshold, "Upper NI threshold must exceed the primary threshold"),
]);

export const configurationSettingsSchema = z.strictObject({
  profiles: z.partialRecord(profileSchema, profileSettingsSchema),
  payroll: payrollSchema,
});

const sourceUrlSchema = z.url({ protocol: /^https$/ }).max(500).refine((value) => {
  const url = new URL(value);
  return !url.username && !url.password;
}, "Use a public HTTPS URL without credentials");

// The tax for a whole year at each level of pay. Article 276 of the Constitution limits it to 2,500.
const taxSlabsSchema = z.array(z.strictObject({ upTo: money.nullable(), tax: money.max(2500) })).min(1).max(20).refine((slabs) =>
  slabs.every(({ upTo }, index) => index === slabs.length - 1 ? upTo === null : upTo !== null && upTo > (slabs[index - 1]?.upTo ?? -1)),
  "Slabs must rise, and only the last one has no limit",
);
const professionalTaxSchema = z.strictObject({
  state: stateSchema,
  basis: z.enum(["month", "halfYear", "year", "taxable"]),
  slabs: taxSlabsSchema,
  womenSlabs: taxSlabsSchema.optional(),
  sourceUrl: sourceUrlSchema.optional(),
});

export const taxConfigurationSchema = z.strictObject({
  country: countrySchema,
  taxYear: taxYearSchema,
  sourceName: z.string().trim().min(1).max(120),
  sourceUrl: sourceUrlSchema,
  effectiveFrom: z.iso.date(),
  lastReviewed: z.iso.date(),
  settings: configurationSettingsSchema,
  brackets: z.partialRecord(profileSchema, z.array(bracketSchema).min(1).max(30)),
  // Optional so that rule versions published before professional tax existed still parse.
  professionalTax: z.array(professionalTaxSchema).min(1).max(40).optional(),
}).superRefine((value, ctx) => {
  if (value.professionalTax && value.country !== "india") {
    ctx.addIssue({ code: "custom", path: ["professionalTax"], message: "Professional tax applies to India only" });
  }
  if (value.professionalTax?.some(({ state }, index, rows) => index > 0 && state <= rows[index - 1].state)) {
    ctx.addIssue({ code: "custom", path: ["professionalTax"], message: "List each state once, in alphabetical order" });
  }
  if (!matchesCountryYear(value.country, value.taxYear) || value.effectiveFrom.slice(0, 4) !== value.taxYear.slice(0, 4)) {
    ctx.addIssue({ code: "custom", path: ["taxYear"], message: "Tax year, country and effective date must agree" });
  }
  if (value.settings.payroll.kind !== value.country) {
    ctx.addIssue({ code: "custom", path: ["settings", "payroll"], message: "Payroll rules must match the country" });
  }
  const profiles = countries[value.country].profiles;
  if (Object.keys(value.brackets).length !== profiles.length || Object.keys(value.settings.profiles).length !== profiles.length) {
    ctx.addIssue({ code: "custom", path: ["settings", "profiles"], message: "Supply exactly the supported country profiles" });
  }
  for (const profile of profiles) {
    const brackets = value.brackets[profile];
    const settings = value.settings.profiles[profile];
    if (!brackets || !settings) {
      ctx.addIssue({ code: "custom", path: ["brackets", profile], message: "Missing country profile" });
      continue;
    }
    const validBrackets = brackets.every((band, index) => {
      const expectedMin = index === 0 ? 0 : brackets[index - 1].max;
      return band.min === expectedMin && (index === brackets.length - 1
        ? band.max === null
        : band.max !== null && band.max > band.min);
    });
    if (!validBrackets) {
      ctx.addIssue({ code: "custom", path: ["brackets", profile], message: "Bands must cover zero and above in order, with no gaps or overlaps" });
    }
    if (value.country === "usa" && settings.additionalMedicareThreshold === undefined) {
      ctx.addIssue({ code: "custom", path: ["settings", "profiles", profile], message: "Additional Medicare threshold is required" });
    }
    if (value.country !== "india" && (settings.rebate || settings.cess !== undefined || settings.surcharge || settings.section80CLimit !== undefined || settings.hra)) {
      ctx.addIssue({ code: "custom", path: ["settings", "profiles", profile], message: "India-only rules in another country's profile" });
    }
    if (settings.surcharge?.some((tier, index, tiers) => index > 0 &&
      (tier.threshold <= tiers[index - 1].threshold || tier.rate < tiers[index - 1].rate))) {
      ctx.addIssue({ code: "custom", path: ["settings", "profiles", profile, "surcharge"], message: "Surcharge thresholds must increase and rates must not decrease" });
    }
  }
});

export const saveCalculationSchema = z.strictObject({
  requestId: z.uuid(),
  ruleId: recordIdSchema,
  input: calculationInputSchema,
  notes: z.string().trim().max(500).optional(),
});

export const historyFiltersSchema = z.object({
  country: countrySchema.optional(),
  taxYear: taxYearSchema.optional(),
  profile: profileSchema.optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

export const calculationResultSchema = z.object({
  grossAnnual: z.number(),
  taxableIncome: z.number(),
  incomeTax: z.number(),
  socialTaxes: z.number(),
  employeeContributions: z.number(),
  employerContributions: z.number(),
  professionalTax: z.number().default(0),
  otherDeductions: z.number(),
  totalDeductions: z.number(),
  netAnnual: z.number(),
  netMonthly: z.number(),
  effectiveTaxRate: z.number(),
  breakdown: z.array(z.object({ id: z.string(), name: z.string(), amount: z.number(), isDeduction: z.boolean() })),
  metadata: z.object({
    sourceName: z.string(),
    sourceUrl: sourceUrlSchema,
    effectiveFrom: z.string(),
    lastReviewed: z.string(),
    rulesVersion: z.number().int(),
  }),
  taxYear: taxYearSchema,
});
