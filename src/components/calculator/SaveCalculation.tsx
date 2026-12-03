"use client";

import { useState, useTransition, useRef } from "react";
import Link from "next/link";
import { saveCalculationAction } from "@/app/actions/calculations";
import type { CalculationInput } from "@/tax/engine/types";
import { Button } from "@/components/ui/button";

export function SaveCalculation({ input, ruleId }: { input: CalculationInput; ruleId: string }) {
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [id, setId] = useState("");
  const [pending, startTransition] = useTransition();
  const attempt = useRef<{ id: string; notes: string } | null>(null);

  function save() {
    const text = notes.trim();
    if (!attempt.current || attempt.current.notes !== text) attempt.current = { id: crypto.randomUUID(), notes: text };
    const requestId = attempt.current.id;
    setError("");
    startTransition(async () => {
      try {
        const response = await saveCalculationAction({ requestId, ruleId, input, notes: text });
        if (response.id) setId(response.id);
        else setError(response.error ?? "Unable to save. Try again.");
      } catch {
        setError("Unable to save. Check your connection and try again.");
      }
    });
  }

  if (id) {
    return <p role="status" className="text-sm">Calculation saved. <Link className="text-primary underline" href={"/dashboard/" + id}>View in history</Link></p>;
  }
  return (
    <div className="space-y-3">
      <details className="text-sm text-text-secondary">
        <summary className="cursor-pointer">Add a note</summary>
        <textarea aria-label="Calculation note" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500}
          disabled={pending} className="mt-2 w-full rounded-md border border-border-subtle bg-elevated p-2" rows={2} />
      </details>
      <Button type="button" onClick={save} disabled={pending}>{pending ? "Saving…" : "Save calculation"}</Button>
      {error && <p role="alert" className="text-sm text-critical">{error}</p>}
    </div>
  );
}
