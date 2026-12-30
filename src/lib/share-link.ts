import { calculationInputSchema } from "@/tax/engine/schemas";
import type { CalculationInput } from "@/tax/engine/types";

// The calculation goes after the #, which browsers never send to a server, so amounts stay out of logs.
export const SHARE_PREFIX = "#calc=";
const MAX_LENGTH = 2000;

export function encodeCalculation(input: CalculationInput) {
  const json = JSON.stringify(calculationInputSchema.parse(input));
  return SHARE_PREFIX + btoa(json).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export function decodeCalculation(hash: string) {
  if (!hash.startsWith(SHARE_PREFIX) || hash.length > MAX_LENGTH) return null;
  try {
    const json = atob(hash.slice(SHARE_PREFIX.length).replaceAll("-", "+").replaceAll("_", "/"));
    return calculationInputSchema.safeParse(JSON.parse(json)).data ?? null;
  } catch {
    return null;
  }
}
