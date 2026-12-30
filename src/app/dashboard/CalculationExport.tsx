"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { savedDate } from "@/lib/format-calculation";
import { countries, profileLabels } from "@/tax/engine/schemas";
import { SavedCalculationDetails, type SavedCalculation } from "./SavedCalculationDetails";

type ExportFormat = "pdf" | "jpeg";

export function CalculationExport({ id, disabled }: { id: string; disabled: boolean }) {
  const report = useRef<HTMLDivElement>(null);
  const [item, setItem] = useState<SavedCalculation | null>(null);
  const [format, setFormat] = useState<ExportFormat | null>(null);
  const [error, setError] = useState("");

  async function download(type: ExportFormat) {
    setFormat(type);
    setError("");
    try {
      const response = await fetch("/api/calculations/" + encodeURIComponent(id), { cache: "no-store" });
      if (!response.ok) {
        setError(response.status === 404 ? "This calculation is no longer available." : "Unable to export this calculation. Please try again.");
        return;
      }

      const calculation: SavedCalculation = await response.json();
      const { toCanvas } = await import("html-to-image");
      await document.fonts.ready;
      if (!report.current) return;
      // Commit the report before capturing its layout.
      flushSync(() => setItem(calculation));
      const canvas = await toCanvas(report.current, { pixelRatio: 2 });
      const filename = `salarycalc-${calculation.country}-${calculation.taxYear}-${calculation.id}`;

      if (type === "jpeg") {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/jpeg", 0.95);
        link.download = filename + ".jpeg";
        link.click();
      } else {
        const { jsPDF } = await import("jspdf");
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const margin = 10;
        const page = pdf.internal.pageSize;
        const scale = Math.min((page.getWidth() - margin * 2) / canvas.width,
          (page.getHeight() - margin * 2) / canvas.height);
        pdf.addImage(canvas, "PNG", margin, margin, canvas.width * scale, canvas.height * scale, undefined, "FAST");
        pdf.save(filename + ".pdf");
      }
    } catch {
      setError("Unable to export this calculation. Please try again.");
    } finally {
      setItem(null);
      setFormat(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 pt-2 sm:justify-end">
        <Button type="button" variant="outline" disabled={disabled || format !== null} onClick={() => download("pdf")}>
          {format === "pdf" ? "Exporting PDF…" : "Export PDF"}
        </Button>
        <Button type="button" variant="outline" disabled={disabled || format !== null} onClick={() => download("jpeg")}>
          {format === "jpeg" ? "Exporting JPEG…" : "Export JPEG"}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-critical">{error}</p>}
      <div aria-hidden="true" inert className="pointer-events-none fixed top-0 -left-[10000px]">
        <div ref={report} className="w-[800px] space-y-4 bg-background p-5 text-left text-text-primary">
          {item && (
            <>
              <header>
                <p className="text-sm font-bold text-primary">SalaryCalc</p>
                <h2 className="mt-1 text-xl font-bold">{countries[item.country].label} · {item.taxYear}</h2>
                <p className="mt-1 text-sm text-text-secondary">{profileLabels[item.profile]} · Saved {savedDate(item.createdAt)}</p>
              </header>
              <SavedCalculationDetails item={item} exportLayout />
            </>
          )}
        </div>
      </div>
    </>
  );
}
