import type { z } from "zod";
import type {
  calculationInputSchema, calculationResultSchema, countrySchema, profileSchema,
  saveCalculationSchema, taxConfigurationSchema,
} from "./schemas";

export type Country = z.infer<typeof countrySchema>;
export type TaxProfile = z.infer<typeof profileSchema>;
export type CalculationInput = z.input<typeof calculationInputSchema>;
export type CalculationResult = z.infer<typeof calculationResultSchema>;
export type TaxConfigurationInput = z.infer<typeof taxConfigurationSchema>;
export type TaxRuleSet = TaxConfigurationInput & { id: string; version: number };
export type ProfileSettings = NonNullable<TaxConfigurationInput["settings"]["profiles"][TaxProfile]>;
export type TaxBracket = NonNullable<TaxConfigurationInput["brackets"][TaxProfile]>[number];
export type StateTax = NonNullable<TaxConfigurationInput["professionalTax"]>[number];
export type SaveCalculationInput = z.input<typeof saveCalculationSchema>;
