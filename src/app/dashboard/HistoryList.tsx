"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteSelectedCalculationsAction } from "@/app/actions/calculations";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { moneyFor, savedDate } from "@/lib/format-calculation";
import { countries, profileLabels } from "@/tax/engine/schemas";
import type { Country, TaxProfile } from "@/tax/engine/types";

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
  const [message, setMessage] = useState("");
  const router = useRouter();

  function deleteSelected() {
    if (!window.confirm("Delete " + selected.length + " selected calculation(s) from your history?")) return;
    startTransition(async () => {
      try {
        const response = await deleteSelectedCalculationsAction(selected);
        if (response.error) setMessage(response.error);
        else {
          setSelected([]);
          setMessage("Deleted " + response.count + " calculation(s).");
          router.refresh();
        }
      } catch {
        setMessage("Unable to delete. Check your connection and try again.");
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
      {message && <p role="status" className="text-sm text-text-secondary">{message}</p>}
      <ul className="space-y-3">
        {items.map((item) => {
          const checked = selected.includes(item.id);
          return (
            <li key={item.id}>
              <Card className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <input className="mt-1 size-4 shrink-0 accent-primary" type="checkbox" name="id" value={item.id}
                    checked={checked} disabled={pending}
                    aria-label={"Select " + countries[item.country].label + " " + moneyFor(item.country, item.inputAmount) + " " + savedDate(item.createdAt)}
                    onChange={() => setSelected((current) => checked ? current.filter((id) => id !== item.id) : [...current, item.id])} />
                  <div className="min-w-0">
                    <Link href={"/dashboard/" + item.id} className="font-bold hover:text-primary hover:underline">
                      {countries[item.country].label} · {item.taxYear}
                    </Link>
                    <p className="text-sm text-text-secondary">{profileLabels[item.profile]} · {savedDate(item.createdAt)}</p>
                    {item.notes && <p className="mt-1 truncate text-sm text-text-secondary">{item.notes}</p>}
                    <Link href={"/dashboard/" + item.id} className="mt-1 inline-block text-sm text-primary hover:underline">View details and export PDF</Link>
                  </div>
                </div>
                <div className="text-sm sm:text-right">
                  <p className="font-mono font-bold text-primary">{moneyFor(item.country, item.netAnnual)} take-home / year</p>
                  <p className="mt-1 text-text-secondary">{moneyFor(item.country, item.inputAmount)} input</p>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </form>
  );
}
