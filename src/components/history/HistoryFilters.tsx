"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { countries, profileLabels } from "@/tax/engine/schemas";
import type { HistoryFilters as Filters } from "@/lib/server/calculations";
import type { TaxProfile } from "@/tax/engine/types";
import { Button } from "@/components/ui/button";

export function HistoryFilters({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const country = filters.country;
  const profiles = country ? countries[country].profiles : Object.keys(profileLabels) as TaxProfile[];

  function applyFilters(params: URLSearchParams) {
    const query = params.toString();
    startTransition(() => router.replace(query ? "/dashboard?" + query : "/dashboard", { scroll: false }));
  }

  return (
    <form action="/dashboard" onSubmit={(event) => {
      event.preventDefault();
      const params = new URLSearchParams();
      for (const [key, value] of new FormData(event.currentTarget)) {
        if (typeof value === "string" && value.trim()) params.set(key, value.trim());
      }
      applyFilters(params);
    }}>
      <fieldset disabled={pending} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="history-country" className="label">Country</label>
          <select name="country" id="history-country" defaultValue={country ?? ""} className="field" onChange={(event) => {
            const nextCountry = event.currentTarget.value;
            applyFilters(new URLSearchParams(nextCountry ? { country: nextCountry } : {}));
          }}>
            <option value="">All countries</option>
            {Object.entries(countries).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select>
        </div>
        <label><span className="label">Tax year</span>
          <input type="text" name="taxYear" defaultValue={filters.taxYear ?? ""} maxLength={7}
            placeholder={country === "usa" ? "2026" : "2026-27"} className="field" />
        </label>
        <div>
          <label htmlFor="history-profile" className="label">Tax profile</label>
          <select name="profile" id="history-profile" defaultValue={filters.profile ?? ""} className="field"
            onChange={(event) => event.currentTarget.form?.requestSubmit()}>
            <option value="">All profiles</option>
            {profiles.map((key) => <option key={key} value={key}>{profileLabels[key]}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit">{pending ? "Filtering…" : "Filter"}</Button>
          <Link href="/dashboard" className="inline-flex min-h-11 items-center px-2 text-sm text-text-secondary hover:underline">Clear</Link>
        </div>
      </fieldset>
      {pending && <p role="status" className="mt-2 text-sm text-text-secondary">Updating history…</p>}
    </form>
  );
}
