import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/server/access";
import { loginDestination } from "@/lib/login-destination";
import { PageShell } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/card";
import { AccountForm } from "@/components/account/AccountForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const notices: Record<string, string> = {
  confirmed: "Your email is confirmed. Sign in to continue.",
  password: "Your password was changed. Sign in with the new one.",
  deleted: "Your account and saved calculations were deleted.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const mode = query.mode === "register" || query.mode === "reset" ? query.mode : "login";
  const notice = typeof query.notice === "string" && Object.hasOwn(notices, query.notice) ? notices[query.notice] : undefined;
  const destination = loginDestination(query.next);
  // A signed-in visitor can still ask for a reset link, to change their password.
  if (mode !== "reset" && await currentUser()) redirect(destination);
  return (
    <PageShell className="max-w-xl pt-12 sm:pt-16">
      <Card className="p-6 sm:p-9">
        {notice && <p role="status" className="note mb-6 px-4 py-3 text-sm font-medium">{notice}</p>}
        <AccountForm key={mode} mode={mode} destination={destination} />
      </Card>
    </PageShell>
  );
}
