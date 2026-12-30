import type { Metadata } from "next";
import Link from "next/link";
import { logoutAction } from "@/app/actions/account";
import { PageShell } from "@/components/layout/PageShell";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requirePageUser } from "@/lib/server/access";
import { DeleteAccount } from "@/components/account/DeleteAccount";
import { UsernameForm } from "@/components/account/UsernameForm";

export const metadata: Metadata = { title: "Account | SalaryCalc", robots: { index: false } };

export default async function AccountPage() {
  const user = await requirePageUser("/account");
  return (
    <PageShell className="max-w-3xl space-y-6 pt-10 sm:pt-14">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Account</h1>
          <p className="mt-1 break-all text-sm text-text-secondary">{user.username && user.username + ", "}{user.email}</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">Calculation history</Link>
          <form action={logoutAction}><Button variant="outline" type="submit">Sign out</Button></form>
        </div>
      </header>
      <Card className="p-6">
        <h2 className="text-lg font-semibold">{user.username ? "Change your username" : "Choose a username"}</h2>
        <p className="mb-5 mt-1 text-text-secondary">Only you can see it. You still sign in with your email.</p>
        <UsernameForm current={user.username} />
      </Card>
      <Card className="p-6">
        <h2 className="text-lg font-semibold">Download your data</h2>
        <p className="mb-5 mt-1 text-text-secondary">A JSON file with your username, email and every saved calculation, including notes.</p>
        <a href="/api/account/export" download className={buttonClass("tint")}>Download my data</a>
      </Card>
      <Card className="p-6">
        <h2 className="text-lg font-semibold">Change your password</h2>
        <p className="mb-5 mt-1 text-text-secondary">We email you a link, so only someone who can read your email can change it.</p>
        <Link href="/login?mode=reset&next=%2Faccount" className={buttonClass("outline")}>Get a password link</Link>
      </Card>
      <Card className="p-6">
        <h2 className="text-lg font-semibold">Delete your account</h2>
        <p className="mb-5 mt-1 text-text-secondary">This removes your account and all saved calculations. It cannot be undone.</p>
        <DeleteAccount />
      </Card>
    </PageShell>
  );
}
