import { Prisma } from "@/generated/prisma/client";
import { db, isDuplicate } from "./db";
import { profileSchema, taxConfigurationSchema } from "@/tax/engine/schemas";
import type { Country, TaxConfigurationInput, TaxRuleSet } from "@/tax/engine/types";

const include = { brackets: { orderBy: { lowerBound: "asc" } }, stateTaxes: true } as const;
type RuleRow = Prisma.TaxConfigurationGetPayload<{ include: typeof include }>;
export type RuleVersion = TaxRuleSet & { publishedAt: string; retiredAt: string | null };

function serializeRule(row: RuleRow): RuleVersion {
  const brackets: TaxConfigurationInput["brackets"] = {};
  for (const bracket of row.brackets) {
    const profile = profileSchema.parse(bracket.profile);
    brackets[profile] ??= [];
    brackets[profile].push({ min: Number(bracket.lowerBound), max: bracket.upperBound === null ? null : Number(bracket.upperBound), rate: Number(bracket.rate) });
  }
  // Sorted here, because the database may order names differently from the published list.
  const professionalTax = row.stateTaxes.sort((a, b) => a.state < b.state ? -1 : 1).map(({ state, basis, slabs, womenSlabs, sourceUrl }) =>
    ({ state, basis, slabs, ...(womenSlabs ? { womenSlabs } : {}), ...(sourceUrl ? { sourceUrl } : {}) }));
  const config = taxConfigurationSchema.parse({
    country: row.country,
    taxYear: row.taxYear,
    sourceName: row.sourceName,
    sourceUrl: row.sourceUrl,
    effectiveFrom: row.effectiveFrom.toISOString().slice(0, 10),
    lastReviewed: row.lastReviewed.toISOString().slice(0, 10),
    settings: row.settings,
    brackets,
    ...(professionalTax.length ? { professionalTax } : {}),
  });
  return { ...config, id: row.id, version: row.version, publishedAt: row.publishedAt.toISOString(), retiredAt: row.retiredAt?.toISOString() ?? null };
}

// Kept on globalThis because Next.js can load this module more than once. The publish script runs in its own
// process, so a new version can take up to five minutes to appear here.
const shared = globalThis as typeof globalThis & { activeTaxRules?: { expires: number; rules: Promise<RuleVersion[]> } };

export function listActiveRules() {
  if (!shared.activeTaxRules || shared.activeTaxRules.expires < Date.now()) {
    const entry = { expires: Date.now() + 5 * 60_000, rules: loadActiveRules() };
    shared.activeTaxRules = entry;
    entry.rules.catch(() => {
      if (shared.activeTaxRules === entry) shared.activeTaxRules = undefined;
    });
  }
  return shared.activeTaxRules.rules;
}

async function loadActiveRules() {
  const rows = await db.taxConfiguration.findMany({
    where: { retiredAt: null },
    include,
    orderBy: [{ country: "asc" }, { taxYear: "desc" }],
  });
  return rows.map(serializeRule);
}

export async function findActiveRule(country: Country, taxYear: string) {
  const row = await db.taxConfiguration.findFirst({ where: { country, taxYear, retiredAt: null }, include });
  return row ? serializeRule(row) : null;
}

export async function findRuleVersion(id: string) {
  const row = await db.taxConfiguration.findUnique({ where: { id }, include });
  return row ? serializeRule(row) : null;
}

export async function listRuleVersions(country: Country, taxYear: string) {
  const rows = await db.taxConfiguration.findMany({ where: { country, taxYear }, include, orderBy: { version: "desc" } });
  return rows.map(serializeRule);
}

function ruleData(config: TaxConfigurationInput, version: number): Prisma.TaxConfigurationCreateInput {
  return {
    country: config.country,
    taxYear: config.taxYear,
    version,
    sourceName: config.sourceName,
    sourceUrl: config.sourceUrl,
    effectiveFrom: new Date(config.effectiveFrom),
    lastReviewed: new Date(config.lastReviewed),
    settings: config.settings,
    brackets: { create: Object.entries(config.brackets).flatMap(([profile, bands]) =>
      bands.map((band) => ({ profile, lowerBound: band.min, upperBound: band.max, rate: band.rate })),
    ) },
    stateTaxes: { create: config.professionalTax },
  };
}

export class RuleConflict extends Error {}

export async function publishRule(rawConfig: TaxConfigurationInput, expectedVersion?: number) {
  const config = taxConfigurationSchema.parse(rawConfig);
  try {
    const next = await db.$transaction(async (tx) => {
      const where = { country: config.country, taxYear: config.taxYear };
      const latest = await tx.taxConfiguration.findFirst({ where, orderBy: { version: "desc" } });
      const current = latest && latest.retiredAt === null ? latest : null;
      if (current?.version !== expectedVersion) throw new RuleConflict("Rule version changed. Reload before publishing.");
      if (current) {
        const retired = await tx.taxConfiguration.updateMany({ where: { id: current.id, retiredAt: null }, data: { retiredAt: new Date() } });
        if (!retired.count) throw new RuleConflict("Rule version changed. Reload before publishing.");
      }
      return tx.taxConfiguration.create({ data: ruleData(config, (latest?.version ?? 0) + 1), include });
    });
    shared.activeTaxRules = undefined;
    return serializeRule(next);
  } catch (error) {
    if (isDuplicate(error)) {
      throw new RuleConflict("Rule version changed. Reload before publishing.");
    }
    throw error;
  }
}

export async function archiveRule(country: Country, taxYear: string, version: number) {
  const result = await db.taxConfiguration.updateMany({ where: { country, taxYear, version, retiredAt: null }, data: { retiredAt: new Date() } });
  shared.activeTaxRules = undefined;
  return result.count > 0;
}

export async function seedRule(rawConfig: TaxConfigurationInput) {
  const config = taxConfigurationSchema.parse(rawConfig);
  const exists = await db.taxConfiguration.findFirst({
    where: { country: config.country, taxYear: config.taxYear }, select: { id: true },
  });
  if (exists) return false;
  try {
    await db.taxConfiguration.create({ data: ruleData(config, 1) });
    return true;
  } catch (error) {
    if (isDuplicate(error)) return false;
    throw error;
  }
}
