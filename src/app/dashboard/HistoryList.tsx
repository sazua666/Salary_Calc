"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteSelectedCalculationsAction } from "@/app/actions/calculations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTimeZone } from "@/hooks/useTimeZone";
import { moneyFor, savedDate } from "@/lib/format-calculation";
import { countries, profileLabels } from "@/tax/engine/schemas";
import type { Country, TaxProfile } from "@/tax/engine/types";
import { CalculationExport } from "./CalculationExport";

type HistoryItem = {
  id: string;
  country: Country;
  taxYear: string;
  profile: TaxProfile;
  inputAmount: number;
  netAnnual: number;
  createdAt: string;
  notes: string | null;
};

export function HistoryList({ items }: { items: HistoryItem[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();
  const timeZone = useTimeZone();

  function deleteSelected() {
    if (!window.confirm("Delete " + selected.length + " selected calculation(s) from your history?")) return;
    startTransition(async () => {
      try {
        const response = await deleteSelectedCalculationsAction(selected);
        if (response.error) setError(response.error);
        else {
          const params = new URLSearchParams(window.location.search);
          params.set("notice", "deleted");
          router.replace("/dashboard?" + params, { scroll: false });
        }
      } catch {
        setError("Unable to delete. Check your connection and try again.");
      }
    });
  }
  return (
    <form action="/dashboard/compare" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-text-secondary">Select entries to delete, or select two to compare.</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="text-critical" onClick={deleteSelected} disabled={pending || !selected.length}>
            {pending ? "Deleting…" : "Delete selected"}
          </Button>
          <Button type="submit" disabled={pending || selected.length !== 2}>Compare selected</Button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-critical">{error}</p>}
      <ul className="space-y-3">
        {items.map((item) => {
          const checked = selected.includes(item.id);
          return (
            <li key={item.id}>
              <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 items-start gap-4">
                  <input className="checkbox" type="checkbox" name="id" value={item.id}
                    checked={checked} disabled={pending}
                    aria-label={"Select " + countries[item.country].label + " " + moneyFor(item.country, item.inputAmount) + " " + savedDate(item.createdAt, timeZone)}
                    onChange={() => setSelected((current) => checked ? current.filter((id) => id !== item.id) : [...current, item.id])} />
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {countries[item.country].label} · {item.taxYear}
                    </p>
                    <p className="text-sm text-text-secondary">{profileLabels[item.profile]} · {savedDate(item.createdAt, timeZone)}</p>
                    {item.notes && <p className="mt-1 truncate text-sm text-text-secondary">{item.notes}</p>}
                  </div>
                </div>
                <div className="space-y-1 text-sm sm:text-right">
                  <p className="text-base font-semibold text-primary">{moneyFor(item.country, item.netAnnual)} take-home / year</p>
                  <p className="text-text-secondary">{moneyFor(item.country, item.inputAmount)} input</p>
                  <CalculationExport id={item.id} disabled={pending} />
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </form>
  );
}
