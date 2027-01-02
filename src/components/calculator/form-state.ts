import { defaultRule } from "@/tax/default-rule";
import { calculationInputSchema, countries } from "@/tax/engine/schemas";
import type { CalculationInput, Country, TaxProfile, TaxRuleSet } from "@/tax/engine/types";

export const presets = {
  india: { symbol: "₹", salary: 2400000, step: 100000, max: 10000000 },
  usa: { symbol: "$", salary: 120000, step: 5000, max: 1000000 },
  uk: { symbol: "£", salary: 80000, step: 1000, max: 500000 },
};

type RentCity = NonNullable<NonNullable<CalculationInput["oldRegime"]>["rentCity"]>;

/** Amounts stay as typed text, so a field can be empty or half written. */
export type FormState = {
  country: Country; taxYear: string; profile: TaxProfile; salaryBasis: "gross" | "ctc";
  salary: string; bonus: string; deductions: string;
  annualWages: string; capped: boolean; gratuity: string; otherNonCash: string;
  section80C: string; hraReceived: string; rentPaid: string; basicPay: string; rentCity: RentCity;
  state: string; womensRate: boolean;
};

export function initialForm(rules: TaxRuleSet[], country: Country, today: string): FormState {
  return {
    country, taxYear: defaultRule(rules, country, today)?.taxYear ?? "", profile: countries[country].profiles[0], salaryBasis: "gross",
    salary: String(presets[country].salary), bonus: "", deductions: "",
    annualWages: "", capped: true, gratuity: "", otherNonCash: "",
    section80C: "", hraReceived: "", rentPaid: "", basicPay: "", rentCity: "other",
    state: "", womensRate: false,
  };
}

export function formFromInput(rules: TaxRuleSet[], input: CalculationInput, today: string): FormState {
  const text = (value?: number) => value ? String(value) : "";
  const { pf, ctcParts, oldRegime } = input;
  return {
    ...initialForm(rules, input.country, today),
    taxYear: input.taxYear, profile: input.profile, salaryBasis: input.salaryBasis ?? "gross",
    salary: String(input.salary), bonus: text(input.bonus), deductions: text(input.additionalDeductions),
    // Zero PF wages are a real answer: they mean the CTC has no employer PF.
    ...(pf ? { annualWages: String(pf.annualWages), capped: pf.capped } : {}),
    gratuity: text(ctcParts?.gratuity), otherNonCash: text(ctcParts?.otherNonCash),
    section80C: text(oldRegime?.section80C), hraReceived: text(oldRegime?.hraReceived), rentPaid: text(oldRegime?.rentPaid),
    basicPay: text(oldRegime?.basicPay), rentCity: oldRegime?.rentCity ?? "other",
    state: input.state ?? "", womensRate: !!input.womensRate,
  };
}

/** The chosen state's professional tax, or undefined when this rule version has no rate for it. */
export const findStateTax = (form: FormState, rule: TaxRuleSet) => rule.professionalTax?.find(({ state }) => state === form.state);

/** Sends only the fields that apply to the chosen country, basis and regime. */
export function parseForm(form: FormState, rule: TaxRuleSet) {
  const india = form.country === "india";
  const { section80C, hraReceived, rentPaid, basicPay, rentCity } = form;
  const relief = rule.settings.profiles[form.profile]?.section80CLimit !== undefined && (section80C || hraReceived || rentPaid || basicPay);
  const stateTax = findStateTax(form, rule);
  return calculationInputSchema.safeParse({
    country: form.country, taxYear: rule.taxYear, profile: form.profile, salary: Number(form.salary), bonus: Number(form.bonus),
    additionalDeductions: Number(form.deductions), salaryBasis: india ? form.salaryBasis : "gross",
    ...(india && form.annualWages ? { pf: { annualWages: Number(form.annualWages), capped: form.capped } } : {}),
    ...(india && form.salaryBasis === "ctc" && (form.gratuity || form.otherNonCash)
      ? { ctcParts: { gratuity: Number(form.gratuity), otherNonCash: Number(form.otherNonCash) } } : {}),
    ...(relief ? { oldRegime: {
      section80C: Number(section80C), hraReceived: Number(hraReceived), rentPaid: Number(rentPaid), basicPay: Number(basicPay), rentCity,
    } } : {}),
    ...(stateTax ? { state: stateTax.state, ...(form.womensRate && stateTax.womenSlabs ? { womensRate: true } : {}) } : {}),
  });
}
