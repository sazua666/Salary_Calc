import "server-only";
import { isAuthError } from "@supabase/supabase-js";
import { Prisma } from "@/generated/prisma/client";
import { ZodError } from "zod";

export class RequestError extends Error {
  constructor(public status: number, message: string, public retryAfter?: number) {
    super(message);
  }
}

// Log event and error code only. Database errors and request inputs can contain private data.
export function logFailure(event: string, error: unknown) {
  console.error(JSON.stringify({
    level: "error",
    event,
    error: error instanceof Error ? error.name : "UnknownError",
    ...(error instanceof Prisma.PrismaClientKnownRequestError ? { code: error.code } : {}),
    ...(isAuthError(error) ? { code: error.code, status: error.status } : {}),
  }));
}

export function publicError(error: unknown, event: string) {
  if (error instanceof RequestError) {
    return { status: error.status, message: error.message, retryAfter: error.retryAfter };
  }
  if (error instanceof ZodError) {
    return { status: 400, message: "Check the submitted fields. " + (error.issues[0]?.message ?? "") };
  }
  logFailure(event, error);
  return { status: 500, message: "The service is temporarily unavailable. Try again shortly." };
}

export function privateJson(body: unknown, status = 200, retryAfter?: number) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (retryAfter) headers.set("Retry-After", String(retryAfter));
  return Response.json(body, { status, headers });
}

export function apiError(error: unknown, event: string) {
  const result = publicError(error, event);
  return privateJson({ error: result.message }, result.status, result.retryAfter);
}

export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if ((origin && URL.parse(origin)?.host !== host) || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new RequestError(403, "Cross-origin requests are forbidden.");
  }
}

export async function readJson(request: Request, limit: number): Promise<unknown> {
  requireSameOrigin(request);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new RequestError(415, "Use application/json.");
  }
  if (Number(request.headers.get("content-length")) > limit) throw new RequestError(413, "Request is too large.");
  if (!request.body) throw new RequestError(400, "A JSON body is required.");

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      total += chunk.value.byteLength;
      if (total > limit) {
        await reader.cancel();
        throw new RequestError(413, "Request is too large.");
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new RequestError(400, "Malformed JSON.");
  }
}
