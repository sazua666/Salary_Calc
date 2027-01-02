import { calculationInputSchema } from "./schemas";
import type { CalculationInput, CalculationResult, ProfileSettings, StateTax, TaxBracket, TaxRuleSet } from "./types";

const roundMoney = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

function progressiveTax(income: number, brackets: TaxBracket[]): number {
  return brackets.reduce((tax, band) =>
    tax + Math.max(0, Math.min(income, band.max ?? income) - band.min) * band.rate, 0);
}

/** Amounts that lower taxable income without lowering take-home pay. Zero unless the rule version sets the limits. */
function oldRegimeRelief(input: CalculationInput, profile: ProfileSettings, employeePf: number) {
  const { section80C = 0, hraReceived = 0, rentPaid = 0, basicPay = 0, rentCity = "other" } = input.oldRegime ?? {};
  const deduction80C = Math.min(profile.section80CLimit ?? 0, section80C + employeePf);
  if (!profile.hra) return { hraExempt: 0, deduction80C };
  const { higherRateCities, higherRate, otherRate, rentOffsetRate } = profile.hra;
  const cityRate = rentCity !== "other" && higherRateCities.includes(rentCity) ? higherRate : otherRate;
  const hraExempt = roundMoney(Math.max(0, Math.min(hraReceived, rentPaid - basicPay * rentOffsetRate, basicPay * cityRate)));
  return { hraExempt, deduction80C };
}

/** The year's tax for the slab this pay falls in. */
function slabTax({ basis, slabs, womenSlabs }: StateTax, womensRate: boolean | undefined, pay: Record<StateTax["basis"], number>) {
  const amount = roundMoney(pay[basis]);
  return ((womensRate && womenSlabs) || slabs).find(({ upTo }) => upTo === null || amount <= upTo)?.tax ?? 0;
}

export function calculateSalary(rawInput: CalculationInput, rules: TaxRuleSet): CalculationResult {
  const input = calculationInputSchema.parse(rawInput);
  const profile = rules.settings.profiles[input.profile];
  const brackets = rules.brackets[input.profile];
  const stateTax = rules.professionalTax?.find(({ state }) => state === input.state);
  if (input.country !== rules.country || input.taxYear !== rules.taxYear || !profile || !brackets || (input.state && !stateTax)) {
    throw new Error("The selected rules do not match this calculation");
  }

  const payroll = rules.settings.payroll;
  const pfWages = payroll.kind === "india" && input.pf
    ? Math.min(input.pf.annualWages, input.pf.capped ? payroll.pfAnnualCap : Infinity)
    : 0;
  const employerContributions = payroll.kind === "india" ? roundMoney(pfWages * payroll.employerPfRate) : 0;
  const employeeContributions = payroll.kind === "india" ? roundMoney(pfWages * payroll.employeePfRate) : 0;
  const { gratuity = 0, otherNonCash = 0 } = input.ctcParts ?? {};
  const nonCashAnnual = input.salaryBasis === "ctc" ? employerContributions + gratuity + otherNonCash : 0;
  const grossAnnual = roundMoney(input.salary + input.bonus - nonCashAnnual);
  const allowance = payroll.kind === "uk"
    ? Math.max(0, profile.allowance - Math.max(0, grossAnnual - payroll.taperStart) * payroll.taperRate)
    : profile.allowance;
  const { hraExempt, deduction80C } = oldRegimeRelief(input, profile, employeeContributions);
  const beforeStateTax = Math.max(0, grossAnnual - hraExempt - allowance - deduction80C);
  // Employers work out monthly slabs from regular pay. A bonus counts only in the longer periods.
  const professionalTax = stateTax ? slabTax(stateTax, input.womensRate, {
    month: (grossAnnual - input.bonus) / 12, halfYear: grossAnnual / 2, year: grossAnnual, taxable: beforeStateTax - (brackets[0].max ?? 0),
  }) : 0;
  // Only the old regime deducts professional tax from income: Income-tax Act 2025, sections 19(1) and 202(2).
  const taxableIncome = roundMoney(Math.max(0, beforeStateTax - (input.profile === "old" ? professionalTax : 0)));
  const baseTax = progressiveTax(taxableIncome, brackets);
  const rebate = profile.rebate;
  const incomeAfterRebate = rebate
    ? Math.max(0, taxableIncome <= rebate.threshold
      ? baseTax - rebate.limit
      : rebate.marginalRelief ? Math.min(baseTax, taxableIncome - rebate.threshold) : baseTax)
    : baseTax;

  // At a surcharge boundary, tax plus surcharge can rise by at most the excess income.
  let taxWithSurcharge = incomeAfterRebate;
  let previousRate = 0;
  for (const tier of profile.surcharge ?? []) {
    if (taxableIncome <= tier.threshold) break;
    const priorTax = progressiveTax(tier.threshold, brackets) * (1 + previousRate);
    taxWithSurcharge = Math.min(incomeAfterRebate * (1 + tier.rate), priorTax + taxableIncome - tier.threshold);
    previousRate = tier.rate;
  }

  const breakdown: CalculationResult["breakdown"] = [];
  function line(id: string, name: string, amount: number, isDeduction = true) {
    breakdown.push({ id, name, amount: roundMoney(amount), isDeduction });
  }

  line("gross", "Gross employment income", grossAnnual, false);
  if (input.salaryBasis === "ctc" && employerContributions > 0) {
    line("employer-pf", "Employer PF included in CTC", employerContributions, false);
  }
  if (gratuity > 0) line("gratuity", "Gratuity included in CTC", gratuity, false);
  if (otherNonCash > 0) line("non-cash", "Other non-cash CTC parts", otherNonCash, false);
  if (hraExempt > 0) line("hra", "HRA exempt from tax", hraExempt, false);
  if (deduction80C > 0) line("80c", employeeContributions > 0 ? "80C deduction, including employee PF" : "80C deduction", deduction80C, false);
  if (payroll.kind === "india") {
    line("tax", "Income tax after rebate", incomeAfterRebate);
    if (taxWithSurcharge > incomeAfterRebate) line("surcharge", "Surcharge", taxWithSurcharge - incomeAfterRebate);
    line("cess", "Health and education cess", taxWithSurcharge * (profile.cess ?? 0));
  } else {
    line("tax", payroll.kind === "usa" ? "Federal income tax" : "Income tax", baseTax);
  }
  const incomeTax = roundMoney(breakdown.filter((item) => item.isDeduction).reduce((sum, item) => sum + item.amount, 0));

  if (payroll.kind === "usa") {
    line("social-security", "Social Security", Math.min(grossAnnual, payroll.socialSecurityCap) * payroll.socialSecurityRate);
    line("medicare", "Medicare", grossAnnual * payroll.medicareRate);
    const additional = Math.max(0, grossAnnual - (profile.additionalMedicareThreshold ?? Infinity)) * payroll.additionalMedicareRate;
    if (additional > 0) line("additional-medicare", "Additional Medicare tax", additional);
  }
  if (payroll.kind === "uk") {
    const mainBand = Math.max(0, Math.min(grossAnnual, payroll.niUpperLimit) - payroll.niThreshold);
    const upperBand = Math.max(0, grossAnnual - payroll.niUpperLimit);
    line("ni", "Employee National Insurance", mainBand * payroll.niMainRate + upperBand * payroll.niUpperRate);
  }
  const socialTaxes = roundMoney(
    breakdown.filter((item) => item.isDeduction).reduce((sum, item) => sum + item.amount, 0) - incomeTax,
  );
  if (input.pf) line("pf", "Employee PF", employeeContributions);
  if (stateTax) line("professional-tax", "Professional tax, " + stateTax.state, professionalTax);
  const otherDeductions = input.additionalDeductions;
  if (otherDeductions > 0) line("other", "Other payroll deductions", otherDeductions);
  const totalDeductions = roundMoney(incomeTax + socialTaxes + employeeContributions + professionalTax + otherDeductions);
  const netAnnual = roundMoney(grossAnnual - totalDeductions);

  return {
    grossAnnual, taxableIncome, incomeTax, socialTaxes, employeeContributions, employerContributions,
    professionalTax, otherDeductions, totalDeductions, netAnnual, netMonthly: roundMoney(netAnnual / 12),
    effectiveTaxRate: grossAnnual ? (incomeTax / grossAnnual) * 100 : 0,
    breakdown,
    metadata: {
      sourceName: rules.sourceName,
      sourceUrl: rules.sourceUrl,
      effectiveFrom: rules.effectiveFrom,
      lastReviewed: rules.lastReviewed,
      rulesVersion: rules.version,
    },
    taxYear: rules.taxYear,
  };
}
