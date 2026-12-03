import { z } from "zod";
import { requireUser } from "@/lib/server/access";
import { apiError, privateJson, readJson, RequestError, requireSameOrigin } from "@/lib/server/errors";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { archiveRule, listRuleVersions, publishRule, RuleConflict } from "@/lib/server/tax-rules";
import { countrySchema, taxConfigurationSchema, taxYearSchema } from "@/tax/engine/schemas";
import type { TaxConfigurationInput } from "@/tax/engine/types";

type Context = { params: Promise<{ country: string; year: string }> };
const keySchema = z.object({ country: countrySchema, year: taxYearSchema });
const versionSchema = z.number().int().positive().max(2147483647);

async function publish(request: Request, { params }: Context, update: boolean) {
  try {
    const user = await requireUser(true);
    await enforceRateLimit("tax-admin-write", user.id, 30, 60);
    const key = keySchema.parse(await params);
    const body = await readJson(request, 32768);
    let rules: TaxConfigurationInput;
    let version: number | undefined;
    if (update) {
      const payload = z.strictObject({ expectedVersion: versionSchema, rules: taxConfigurationSchema }).parse(body);
      rules = payload.rules;
      version = payload.expectedVersion;
    } else {
      rules = taxConfigurationSchema.parse(body);
    }
    if (rules.country !== key.country || rules.taxYear !== key.year) {
      throw new RequestError(400, "Rule country and year must match the URL.");
    }
    return privateJson(await publishRule(rules, version), 201);
  } catch (error) {
    return apiError(error instanceof RuleConflict ? new RequestError(409, error.message) : error, "api.tax_admin.publish");
  }
}

export async function POST(request: Request, context: Context) {
  return publish(request, context, false);
}

export async function PUT(request: Request, context: Context) {
  return publish(request, context, true);
}

export async function GET(_request: Request, { params }: Context) {
  try {
    const user = await requireUser(true);
    await enforceRateLimit("tax-admin-read", user.id, 120, 60);
    const { country, year } = keySchema.parse(await params);
    return privateJson(await listRuleVersions(country, year));
  } catch (error) {
    return apiError(error, "api.tax_admin.read");
  }
}

export async function DELETE(request: Request, { params }: Context) {
  try {
    requireSameOrigin(request);
    const user = await requireUser(true);
    await enforceRateLimit("tax-admin-write", user.id, 30, 60);
    const { country, year } = keySchema.parse(await params);
    const version = z.coerce.number().pipe(versionSchema).parse(new URL(request.url).searchParams.get("version"));
    if (!(await archiveRule(country, year, version))) throw new RequestError(409, "This rule version is no longer active.");
    return new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return apiError(error, "api.tax_admin.archive");
  }
}
