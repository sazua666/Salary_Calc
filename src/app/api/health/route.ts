import { db } from "@/lib/server/db";
import { logFailure, privateJson } from "@/lib/server/errors";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return privateJson({ status: "ok" });
  } catch (error) {
    logFailure("health.database", error);
    return privateJson({ status: "unavailable" }, 503);
  }
}
