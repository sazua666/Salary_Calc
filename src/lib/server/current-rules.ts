import "server-only";
import { connection } from "next/server";
import { defaultRule } from "@/tax/default-rule";
import { countrySchema } from "@/tax/engine/schemas";
import { logFailure } from "./errors";
import { listActiveRules } from "./tax-rules";

/** The rules in effect today, one per country. Empty when the database cannot be reached. */
export async function currentRules() {
  await connection();
  const today = new Date().toISOString().slice(0, 10);
  try {
    const rules = await listActiveRules();
    return countrySchema.options.flatMap((country) => defaultRule(rules, country, today) ?? []);
  } catch (error) {
    logFailure("pages.rules", error);
    return [];
  }
}
