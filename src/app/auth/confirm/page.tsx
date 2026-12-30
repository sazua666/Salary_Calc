import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/card";
import { LinkForm } from "@/components/account/LinkForm";

export const metadata: Metadata = { title: "Confirm | SalaryCalc", robots: { index: false }, referrer: "no-referrer" };

/** Opened from an email. Nothing happens until the button is pressed, because mail scanners open links too. */
export default async function ConfirmPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token_hash: token, type } = await searchParams;
  const recovery = type === "recovery";
  return (
    <PageShell className="max-w-xl pt-12 sm:pt-16">
      <Card className="glow-card p-6 sm:p-9">
        <h1 className="text-3xl font-bold tracking-tight">{recovery ? "Choose a new password" : "Confirm your email"}</h1>
        <p className="mb-7 mt-2 text-text-secondary">
          {recovery ? "This signs you out on every device." : "Press the button to finish creating your account."}
        </p>
        <LinkForm recovery={recovery} token={typeof token === "string" ? token : ""} />
      </Card>
    </PageShell>
  );
}
