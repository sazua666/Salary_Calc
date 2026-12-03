import { apiError, RequestError } from "@/lib/server/errors";
import { clientAddress, enforceRateLimit } from "@/lib/server/rate-limit";
import { findActiveRule } from "@/lib/server/tax-rules";
import { countrySchema, taxYearSchema } from "@/tax/engine/schemas";

type Context = { params: Promise<{ country: string; year: string }> };

export async function GET(request: Request, { params }: Context) {
  try {
    await enforceRateLimit("tax-rules-read", clientAddress(request.headers), 300, 60);
    const { country, year } = await params;
    const rules = await findActiveRule(countrySchema.parse(country), taxYearSchema.parse(year));
    if (!rules) throw new RequestError(404, "Tax rules not found.");
    return Response.json(rules);
  } catch (error) {
    return apiError(error, "api.tax_rules.detail");
  }
}
