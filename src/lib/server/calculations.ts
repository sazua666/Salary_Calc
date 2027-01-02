import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db, isDuplicate } from "./db";
import { calculateSalary } from "@/tax/engine/calculate-salary";
import { calculationInputSchema, calculationResultSchema, historyFiltersSchema, profileSchema, saveCalculationSchema } from "@/tax/engine/schemas";
import type { SaveCalculationInput } from "@/tax/engine/types";
import type { z } from "zod";
import { RequestError } from "./errors";
import { findRuleVersion } from "./tax-rules";

const summary = {
  id: true, country: true, taxYear: true, profile: true,
  inputAmount: true, netAnnual: true, notes: true, createdAt: true,
} satisfies Prisma.SalaryCalculationSelect;
type Summary = Prisma.SalaryCalculationGetPayload<{ select: typeof summary }>;
export type HistoryFilters = z.output<typeof historyFiltersSchema>;

function serializeSummary(row: Summary) {
  return {
    ...row, profile: profileSchema.parse(row.profile), inputAmount: Number(row.inputAmount),
    netAnnual: Number(row.netAnnual), createdAt: row.createdAt.toISOString(),
  };
}

function serializeDetail(row: Prisma.SalaryCalculationGetPayload<Record<string, never>>) {
  const { id, country, taxYear, profile, inputAmount, netAnnual, notes, createdAt, input, result, ruleId } = row;
  return {
    ...serializeSummary({ id, country, taxYear, profile, inputAmount, netAnnual, notes, createdAt }),
    ruleId, input: calculationInputSchema.parse(input), result: calculationResultSchema.parse(result),
  };
}

export async function saveCalculation(userId: string, raw: SaveCalculationInput) {
  const data = saveCalculationSchema.parse(raw);
  const byRequest = { userId_requestId: { userId, requestId: data.requestId } };
  const notes = data.notes || null;
  function reuse(row: Prisma.SalaryCalculationGetPayload<Record<string, never>>) {
    const detail = serializeDetail(row);
    const ordered = (value: z.output<typeof calculationInputSchema>) => JSON.stringify([
      value.country, value.taxYear, value.profile, value.salary, value.bonus,
      value.additionalDeductions, value.salaryBasis, value.pf?.annualWages, value.pf?.capped,
      value.ctcParts?.gratuity, value.ctcParts?.otherNonCash,
      value.oldRegime?.section80C, value.oldRegime?.hraReceived, value.oldRegime?.rentPaid,
      value.oldRegime?.basicPay, value.oldRegime?.rentCity,
      value.state, value.womensRate,
    ]);
    if (detail.ruleId !== data.ruleId || detail.notes !== notes || ordered(detail.input) !== ordered(data.input)) {
      throw new RequestError(409, "This save request was already used for a different calculation.");
    }
    return detail;
  }

  const previous = await db.salaryCalculation.findUnique({ where: byRequest });
  if (previous) return reuse(previous);

  // Use the exact displayed version so a publication cannot change the result mid-save.
  const rules = await findRuleVersion(data.ruleId);
  const { state } = data.input;
  if (!rules || rules.country !== data.input.country || rules.taxYear !== data.input.taxYear
    || (state && !rules.professionalTax?.some((row) => row.state === state))) {
    throw new RequestError(400, "The selected rules do not match this calculation.");
  }

  const result = calculateSalary(data.input, rules);
  try {
    const row = await db.salaryCalculation.create({
      data: {
        userId, ruleId: rules.id, requestId: data.requestId, notes,
        country: data.input.country, taxYear: data.input.taxYear, profile: data.input.profile,
        inputAmount: Math.round((data.input.salary + data.input.bonus) * 100) / 100,
        netAnnual: result.netAnnual, input: data.input, result,
      },
    });
    return serializeDetail(row);
  } catch (error) {
    if (isDuplicate(error)) {
      const winner = await db.salaryCalculation.findUnique({ where: byRequest });
      if (winner) return reuse(winner);
    }
    throw error;
  }
}

export async function listCalculations(userId: string, { country, taxYear, profile, page }: HistoryFilters) {
  const pageSize = 20;
  const rows = await db.salaryCalculation.findMany({
    where: { userId, country, taxYear, profile }, select: summary,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize, take: pageSize + 1,
  });
  return { items: rows.slice(0, pageSize).map(serializeSummary), page, hasNext: rows.length > pageSize };
}

export async function exportCalculations(userId: string) {
  const rows = await db.salaryCalculation.findMany({
    where: { userId }, include: { rule: { select: { version: true, sourceName: true, sourceUrl: true } } },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  // The stored inputs and results go out exactly as saved, whatever format they were saved in.
  return rows.map(({ rule, country, taxYear, profile, input, result, notes, createdAt }) =>
    ({ savedAt: createdAt.toISOString(), country, taxYear, profile, taxRules: rule, input, result, notes }));
}

export async function getCalculation(userId: string, id: string) {
  const row = await db.salaryCalculation.findFirst({ where: { id, userId } });
  return row ? serializeDetail(row) : null;
}

export async function getCalculationsForComparison(userId: string, ids: string[]) {
  const rows = await db.salaryCalculation.findMany({ where: { id: { in: ids }, userId } });
  const results = new Map(rows.map((row) => [row.id, serializeDetail(row)]));
  return ids.flatMap((id) => results.get(id) ?? []);
}

export async function deleteCalculation(userId: string, id: string) {
  const result = await db.salaryCalculation.deleteMany({ where: { id, userId } });
  return result.count > 0;
}
