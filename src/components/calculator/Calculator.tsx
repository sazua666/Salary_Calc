import { connection } from "next/server";
import { Card } from "@/components/ui/card";
import { currentUser } from "@/lib/server/access";
import { logFailure } from "@/lib/server/errors";
import { listActiveRules } from "@/lib/server/tax-rules";
import type { Country } from "@/tax/engine/types";
import { CustomSalaryCalculator } from "./CustomSalaryCalculator";

export async function Calculator({ quick = false, country }: { quick?: boolean; country?: Country }) {
  await connection();
  const [rules, user] = await Promise.allSettled([listActiveRules(), currentUser()]);
  if (rules.status === "rejected") logFailure("calculator.rules", rules.reason);
  if (user.status === "rejected") logFailure("calculator.session", user.reason);
  if (rules.status === "rejected" || !rules.value.length) {
    return (
      <Card className="mx-auto max-w-3xl p-8 text-center">
        <h2 className="text-xl font-semibold">Tax rules unavailable</h2>
        <p className="mt-2 text-text-secondary">Reload the page in a moment to use the calculator.</p>
      </Card>
    );
  }
  const today = new Date().toISOString().slice(0, 10);
  return <CustomSalaryCalculator today={today} rules={rules.value} signedIn={user.status === "fulfilled" && !!user.value} quick={quick} country={country} />;
}
