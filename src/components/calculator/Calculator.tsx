import { connection } from "next/server";
import { currentUser } from "@/lib/server/access";
import { logFailure } from "@/lib/server/errors";
import { listActiveRules } from "@/lib/server/tax-rules";
import { CustomSalaryCalculator } from "./CustomSalaryCalculator";
import { Card } from "@/components/ui/card";

export function CalculatorLoading() {
  return <Card className="mx-auto max-w-6xl p-8" role="status">Loading tax rules…</Card>;
}

export async function Calculator({ quick = false }: { quick?: boolean }) {
  await connection();
  const [rules, user] = await Promise.allSettled([listActiveRules(), currentUser()]);
  if (rules.status === "rejected") logFailure("calculator.rules", rules.reason);
  if (user.status === "rejected") logFailure("calculator.session", user.reason);
  if (rules.status === "rejected" || !rules.value.length) {
    return (
      <Card className="mx-auto max-w-6xl p-8">
        <h2 className="text-xl font-bold">Tax rules unavailable</h2>
        <p className="mt-2 text-sm text-text-secondary">Try reloading the calculator in a moment.</p>
      </Card>
    );
  }
  const today = new Date().toISOString().slice(0, 10);
  return <CustomSalaryCalculator today={today} rules={rules.value} signedIn={user.status === "fulfilled" && !!user.value} quick={quick} />;
}
