"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { encodeCalculation } from "@/lib/share-link";
import type { CalculationInput } from "@/tax/engine/types";

export function ShareLink({ input }: { input: CalculationInput }) {
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState("");

  async function copy() {
    const link = window.location.origin + "/salary-calculator" + encodeCalculation(input);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setManualLink(link);
    }
  }

  const Icon = copied ? Check : Link2;
  return (
    <div className="space-y-2">
      <Button variant="outline" type="button" onClick={copy} className="w-full"><Icon size={18} aria-hidden="true" /> Copy link to this result</Button>
      <p role="status" className="text-sm text-text-secondary">{copied && "Link copied. Anyone who has it can see these amounts."}</p>
      {manualLink && (
        <label className="block text-sm text-text-secondary">
          Your browser blocked copying. Copy this link yourself. Anyone who has it can see these amounts.
          <input readOnly value={manualLink} onFocus={(event) => event.target.select()} className="field mt-2" />
        </label>
      )}
    </div>
  );
}
