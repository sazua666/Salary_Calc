import { apiError } from "@/lib/server/errors";
import { clientAddress, enforceRateLimit } from "@/lib/server/rate-limit";
import { listActiveRules } from "@/lib/server/tax-rules";

export async function GET(request: Request) {
  try {
    await enforceRateLimit("tax-rules-read", clientAddress(request.headers), 300, 60);
    return Response.json(await listActiveRules());
  } catch (error) {
    return apiError(error, "api.tax_rules.list");
  }
}
