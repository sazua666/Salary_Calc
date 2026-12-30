"use client";

import { useState, useTransition, useRef } from "react";
import Link from "next/link";
import { saveCalculationAction } from "@/app/actions/calculations";
import type { CalculationInput } from "@/tax/engine/types";
import { Button } from "@/components/ui/button";

export function SaveCalculation({ input, ruleId }: { input: CalculationInput; ruleId: string }) {
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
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
        if (response.id) setSaved(true);
        else setError(response.error ?? "Unable to save. Try again.");
      } catch {
        setError("Unable to save. Check your connection and try again.");
      }
    });
  }

  if (saved) {
    return <p role="status" className="note p-4">Calculation saved. <Link className="font-semibold underline" href="/dashboard">View in history</Link></p>;
  }
  return (
    <div className="space-y-3">
      <details className="text-text-secondary">
        <summary className="py-2 text-sm">Add a note</summary>
        <textarea aria-label="Calculation note" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500}
          disabled={pending} className="field mt-1" rows={2} />
      </details>
      <Button variant="tint" type="button" onClick={save} disabled={pending} className="w-full">{pending ? "Saving…" : "Save calculation"}</Button>
      {error && <p role="alert" className="text-sm text-critical">{error}</p>}
    </div>
  );
}
