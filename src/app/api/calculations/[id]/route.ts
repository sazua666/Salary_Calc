import { requireUser } from "@/lib/server/access";
import { deleteCalculation, getCalculation } from "@/lib/server/calculations";
import { apiError, privateJson, RequestError, requireSameOrigin } from "@/lib/server/errors";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { recordIdSchema } from "@/tax/engine/schemas";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const user = await requireUser();
    await enforceRateLimit("calculation-read", user.id, 120, 60);
    const id = recordIdSchema.parse((await params).id);
    const item = await getCalculation(user.id, id);
    if (!item) throw new RequestError(404, "Calculation not found.");
    return privateJson(item);
  } catch (error) {
    return apiError(error, "api.calculations.detail");
  }
}

export async function DELETE(request: Request, { params }: Context) {
  try {
    requireSameOrigin(request);
    const user = await requireUser();
    await enforceRateLimit("calculation-write", user.id, 40, 60);
    const id = recordIdSchema.parse((await params).id);
    if (!(await deleteCalculation(user.id, id))) throw new RequestError(404, "Calculation not found.");
    return new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return apiError(error, "api.calculations.delete");
  }
}
