"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requirePageUser, requireUser } from "@/lib/server/access";
import { deleteCalculation, saveCalculation } from "@/lib/server/calculations";
import { publicError, RequestError } from "@/lib/server/errors";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { recordIdSchema } from "@/tax/engine/schemas";
import type { SaveCalculationInput } from "@/tax/engine/types";

export async function saveCalculationAction(payload: SaveCalculationInput) {
  try {
    const user = await requireUser();
    await enforceRateLimit("calculation-write", user.id, 40, 60);
    const item = await saveCalculation(user.id, payload);
    revalidatePath("/dashboard");
    return { id: item.id };
  } catch (error) {
    return { error: publicError(error, "calculation.save").message };
  }
}

export async function deleteSelectedCalculationsAction(ids: string[]) {
  try {
    const user = await requireUser();
    const selected = z.array(recordIdSchema).min(1).max(20).parse(ids);
    await enforceRateLimit("calculation-write", user.id, 40, 60);
    const result = await db.salaryCalculation.deleteMany({
      where: { userId: user.id, id: { in: selected } },
    });
    revalidatePath("/dashboard");
    return { count: result.count };
  } catch (error) {
    return { error: publicError(error, "calculation.delete_selected").message };
  }
}

export async function deleteCalculationAction(form: FormData) {
  const user = await requirePageUser("/dashboard");
  const id = recordIdSchema.safeParse(form.get("id"));
  if (!id.success) redirect("/dashboard?notice=unavailable");
  let available: boolean;
  try {
    await enforceRateLimit("calculation-write", user.id, 40, 60);
    available = await deleteCalculation(user.id, id.data);
  } catch (error) {
    const notice = error instanceof RequestError && error.status === 429 ? "rate-limit" : "error";
    publicError(error, "calculation.delete");
    redirect("/dashboard?notice=" + notice);
  }
  revalidatePath("/dashboard");
  redirect("/dashboard?notice=" + (available ? "deleted" : "unavailable"));
}
