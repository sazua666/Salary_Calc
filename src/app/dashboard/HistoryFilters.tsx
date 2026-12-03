"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { countries, profileLabels } from "@/tax/engine/schemas";
import type { HistoryFilters as Filters } from "@/lib/server/calculations";
import { Button } from "@/components/ui/button";

export function HistoryFilters({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [country, setCountry] = useState(filters.country ?? "");
  const [pending, startTransition] = useTransition();
  const field = "w-full rounded-md border border-border-subtle bg-elevated p-2 text-sm";
  const profiles = country ? countries[country as keyof typeof countries].profiles : Object.keys(profileLabels);

  return (
    <form action="/dashboard" onSubmit={(event) => {
      event.preventDefault();
      const params = new URLSearchParams();
      for (const [key, value] of new FormData(event.currentTarget)) {
        if (typeof value === "string" && value.trim()) params.set(key, value.trim());
      }
      startTransition(() => router.replace("/dashboard?" + params.toString(), { scroll: false }));
    }}>
      <fieldset disabled={pending} className="grid items-end gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-sm font-semibold"><span>Country</span>
          <select name="country" value={country} className={field} onChange={(event) => {
            const form = event.currentTarget.form;
            setCountry(event.target.value);
            // Country changes start a new filter, avoiding incompatible years and profiles.
            if (form) {
              (form.elements.namedItem("taxYear") as HTMLInputElement).value = "";
              (form.elements.namedItem("profile") as HTMLSelectElement).value = "";
              form.requestSubmit();
            }
          }}>
            <option value="">All countries</option>
            {Object.entries(countries).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold"><span>Tax year</span>
          <input type="text" name="taxYear" defaultValue={filters.taxYear ?? ""} maxLength={7}
            placeholder={country === "usa" ? "2026" : "2026-27"} className={field} />
        </label>
        <label className="space-y-1 text-sm font-semibold"><span>Tax profile</span>
          <select name="profile" defaultValue={filters.profile ?? ""} className={field}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}>
            <option value="">All profiles</option>
            {profiles.map((key) => <option key={key} value={key}>{profileLabels[key as keyof typeof profileLabels]}</option>)}
          </select>
        </label>
        <div className="flex items-center gap-3">
          <Button type="submit">{pending ? "Filtering…" : "Filter"}</Button>
          <Link href="/dashboard" className="text-sm text-text-secondary hover:underline">Clear</Link>
        </div>
      </fieldset>
      {pending && <p role="status" className="mt-2 text-sm text-text-secondary">Updating history…</p>}
    </form>
  );
}
