import Link from "next/link";
import { logoutAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requirePageUser } from "@/lib/server/access";
import { listCalculations } from "@/lib/server/calculations";
import { countries, historyFiltersSchema, profileLabels } from "@/tax/engine/schemas";
import { HistoryList } from "./HistoryList";

const notices: Record<string, string> = {
  deleted: "Calculation deleted.",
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
  const filters = parsed.success ? parsed.data : { page: 1 };
  const history = await listCalculations(user.id, filters);
  const notice = typeof query.notice === "string" && Object.hasOwn(notices, query.notice) ? notices[query.notice] : undefined;

  function pageLink(page: number) {
    const params = new URLSearchParams({ page: String(page) });
    if (filters.country) params.set("country", filters.country);
    if (filters.taxYear) params.set("taxYear", filters.taxYear);
    if (filters.profile) params.set("profile", filters.profile);
    return "/dashboard?" + params;
  }
  const field = "w-full rounded-md border border-border-subtle bg-elevated p-2 text-sm";
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Calculation history</h1>
          <p className="mt-1 text-sm text-text-secondary">{user.email}</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/salary-calculator" className="text-sm font-bold text-primary hover:underline">New calculation</Link>
          <form action={logoutAction}><Button variant="outline" type="submit">Sign out</Button></form>
        </div>
      </header>
      {notice && <p role="status" className="text-sm text-text-secondary">{notice}</p>}
      {!parsed.success && <p role="alert" className="text-sm text-critical">The filters were invalid. Showing all calculations.</p>}
      <Card className="p-5">
        <form action="/dashboard" className="grid items-end gap-3 sm:grid-cols-4">
          <label className="space-y-1 text-sm font-semibold"><span>Country</span>
            <select name="country" defaultValue={filters.country ?? ""} className={field}>
              <option value="">All countries</option>
              {Object.entries(countries).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold"><span>Tax year</span>
            <input type="text" name="taxYear" defaultValue={filters.taxYear ?? ""} maxLength={7} placeholder="2026 or 2026-27" className={field} />
          </label>
          <label className="space-y-1 text-sm font-semibold"><span>Tax profile</span>
            <select name="profile" defaultValue={filters.profile ?? ""} className={field}>
              <option value="">All profiles</option>
              {Object.entries(profileLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
            </select>
          </label>
          <div className="flex items-center gap-3">
            <Button type="submit">Filter</Button>
            <Link href="/dashboard" className="text-sm text-text-secondary hover:underline">Clear</Link>
          </div>
        </form>
      </Card>
      {history.items.length
        ? <HistoryList key={history.items.map((item) => item.id).join(",")} items={history.items} />
        : <Card className="p-7">
          <h2 className="text-lg font-bold">{filters.country || filters.taxYear || filters.profile || history.page > 1 ? "No matching calculations" : "No saved calculations yet"}</h2>
          <Link href={filters.country || filters.taxYear || filters.profile ? "/dashboard" : "/salary-calculator"} className="mt-2 inline-block text-sm text-primary hover:underline">
            {filters.country || filters.taxYear || filters.profile ? "Clear filters" : "Open calculator"}
          </Link>
        </Card>}
      {(history.page > 1 || history.hasNext) && (
        <nav aria-label="History pages" className="flex items-center justify-center gap-6 text-sm">
          {history.page > 1 && <Link className="text-primary hover:underline" href={pageLink(history.page - 1)}>Previous</Link>}
          <span>Page {history.page}</span>
          {history.hasNext && history.page < 10000 && <Link className="text-primary hover:underline" href={pageLink(history.page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
