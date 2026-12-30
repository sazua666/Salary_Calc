import { requireUser } from "@/lib/server/access";
import { exportCalculations } from "@/lib/server/calculations";
import { apiError, privateJson, requireSameOrigin } from "@/lib/server/errors";
import { enforceRateLimit } from "@/lib/server/rate-limit";

export async function GET(request: Request) {
  try {
    requireSameOrigin(request);
    const user = await requireUser();
    await enforceRateLimit("account-export", user.id, 10, 3600);
    const response = privateJson({ exportedAt: new Date().toISOString(), username: user.username, email: user.email, calculations: await exportCalculations(user.id) });
    response.headers.set("Content-Disposition", 'attachment; filename="salarycalc-data.json"');
    return response;
  } catch (error) {
    return apiError(error, "api.account.export");
  }
}
