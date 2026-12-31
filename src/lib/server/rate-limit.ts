import "server-only";
import { createHmac, randomInt } from "node:crypto";
import { isIP } from "node:net";
import { headers as requestHeaders } from "next/headers";
import { db } from "./db";
import { logFailure, RequestError } from "./errors";

export function clientAddress(headers: Headers) {
  const name = process.env.TRUSTED_IP_HEADER;
  const value = name ? headers.get(name)?.trim() : undefined;
  return value && isIP(value) ? value : "shared";
}

export async function enforceRateLimit(scope: string, subject: string, limit: number, windowSeconds: number) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required");
  const key = createHmac("sha256", secret).update(scope + "\0" + subject).digest("hex");
  const seconds = Math.floor(Date.now() / 1000);
  const retryAfter = windowSeconds - (seconds % windowSeconds);
  const expiresAt = new Date((seconds + retryAfter) * 1000);

  // A single upsert makes the fixed window consistent across requests and processes.
  const [bucket] = await db.$queryRaw<{ hits: number }[]>`
    INSERT INTO "RateLimitBucket" ("key", "hits", "expiresAt") VALUES (${key}, 1, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET
      "hits" = CASE
        WHEN "RateLimitBucket"."expiresAt" < EXCLUDED."expiresAt" THEN 1
        ELSE LEAST("RateLimitBucket"."hits" + 1, ${limit + 1})
      END,
      "expiresAt" = GREATEST("RateLimitBucket"."expiresAt", EXCLUDED."expiresAt")
    RETURNING "hits"
  `;

  if (randomInt(100) === 0) {
    try {
      await db.rateLimitBucket.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    } catch (error) {
      logFailure("rate_limit.cleanup", error);
    }
  }
  if (bucket.hits > limit) throw new RequestError(429, "Too many requests. Try again shortly.", retryAfter);
}

/** Behind a proxy that hides visitor addresses, everyone shares one larger allowance. */
export async function limitAddress(scope: string, limit: number, sharedLimit: number, windowSeconds: number) {
  const address = clientAddress(await requestHeaders());
  await enforceRateLimit(scope, address, address === "shared" ? sharedLimit : limit, windowSeconds);
}
