import { requireUser } from "@/lib/server/access";
import { listCalculations, saveCalculation } from "@/lib/server/calculations";
import { apiError, privateJson, readJson } from "@/lib/server/errors";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { historyFiltersSchema, saveCalculationSchema } from "@/tax/engine/schemas";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    await enforceRateLimit("calculation-read", user.id, 120, 60);
    const query = new URL(request.url).searchParams;
    const filters = historyFiltersSchema.parse(Object.fromEntries(query));
    return privateJson(await listCalculations(user.id, filters));
  } catch (error) {
    return apiError(error, "api.calculations.list");
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    await enforceRateLimit("calculation-write", user.id, 40, 60);
    const data = saveCalculationSchema.parse(await readJson(request, 8192));
    return privateJson(await saveCalculation(user.id, data), 201);
  } catch (error) {
    return apiError(error, "api.calculations.save");
  }
}
