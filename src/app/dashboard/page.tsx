import Link from "next/link";
import { logoutAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requirePageUser } from "@/lib/server/access";
import { listCalculations } from "@/lib/server/calculations";
import { countries, countrySchema, historyFiltersSchema } from "@/tax/engine/schemas";
import { HistoryList } from "@/components/history/HistoryList";
import { HistoryFilters } from "@/components/history/HistoryFilters";

const notices: Record<string, string> = {
  deleted: "Deleted from your history.",
  unavailable: "That calculation is unavailable.",
  "rate-limit": "Too many attempts. Try again shortly.",
  error: "The calculation could not be deleted. Try again.",
};

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requirePageUser("/dashboard");
  const query = await searchParams;
  const parsed = historyFiltersSchema.safeParse({
    country: query.country || undefined, taxYear: query.taxYear || undefined,
    profile: query.profile || undefined, page: query.page || undefined,
  });
  const filters = parsed.success ? parsed.data : { page: 1, country: countrySchema.safeParse(query.country).data };
  const history = await listCalculations(user.id, filters);
  const notice = typeof query.notice === "string" && Object.hasOwn(notices, query.notice) ? notices[query.notice] : undefined;

  function pageLink(page: number) {
    const params = new URLSearchParams({ page: String(page) });
    if (filters.country) params.set("country", filters.country);
    if (filters.taxYear) params.set("taxYear", filters.taxYear);
    if (filters.profile) params.set("profile", filters.profile);
    return "/dashboard?" + params;
  }
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.02em]">Calculation history</h1>
          <p className="mt-1 text-sm text-text-secondary">{user.username ?? user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/salary-calculator" className="inline-flex min-h-11 items-center text-sm font-semibold text-secondary hover:underline">New calculation</Link>
          <Link href="/account" className="inline-flex min-h-11 items-center text-sm font-semibold text-secondary hover:underline">Account</Link>
          <form action={logoutAction}><Button variant="outline" type="submit">Sign out</Button></form>
        </div>
      </header>
      {notice && <p role="status" className="text-sm text-text-secondary">{notice}</p>}
      {!parsed.success && <p role="alert" className="text-sm text-critical">Check the filter values and try again.</p>}
      <Card className="p-5">
        <HistoryFilters key={JSON.stringify(filters)} filters={filters} />
      </Card>
      {history.items.length
        ? <HistoryList key={history.items.map((item) => item.id).join(",")} items={history.items} />
        : <Card className="p-7">
          <h2 className="text-lg font-semibold">{filters.country || filters.taxYear || filters.profile || history.page > 1 ? "No matching calculations" : "No saved calculations yet"}</h2>
          {filters.country && <p className="mt-1 text-sm text-text-secondary">No calculations match these filters for {countries[filters.country].label}.</p>}
          <Link href={filters.country || filters.taxYear || filters.profile ? "/dashboard" : "/salary-calculator"} className="mt-2 inline-block text-sm text-secondary hover:underline">
            {filters.country || filters.taxYear || filters.profile ? "Clear filters" : "Open calculator"}
          </Link>
        </Card>}
      {(history.page > 1 || history.hasNext) && (
        <nav aria-label="History pages" className="flex min-h-11 items-center justify-center gap-6 text-sm">
          {history.page > 1 && <Link className="text-secondary hover:underline" href={pageLink(history.page - 1)}>Previous</Link>}
          <span>Page {history.page}</span>
          {history.hasNext && history.page < 10000 && <Link className="text-secondary hover:underline" href={pageLink(history.page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
