import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/server/access";
import { loginDestination } from "@/lib/login-destination";
import { PageShell } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/card";
import { AccountForm } from "./AccountForm";

export const metadata: Metadata = { title: "Sign in | SalaryCalc", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string; next?: string }> }) {
  const { mode, next } = await searchParams;
  const register = mode === "register";
  const destination = loginDestination(next);
  if (await currentUser()) redirect(destination);
  return (
    <PageShell className="max-w-xl pt-12 sm:pt-16">
      <Card className="glow-card p-6 sm:p-9">
        <h1 className="text-3xl font-bold tracking-tight">{register ? "Create an account" : "Sign in"}</h1>
        <p className="mb-7 mt-2 text-text-secondary">Save and compare your salary estimates across tax years.</p>
        <AccountForm key={String(register)} register={register} destination={destination} />
      </Card>
    </PageShell>
  );
}
