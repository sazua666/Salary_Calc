"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function CalculationExport({ children, filename }: { children: React.ReactNode; filename: string }) {
  const content = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function download() {
    if (!content.current || pending) return;
    setPending(true);
    setError("");
    try {
      const [{ toCanvas }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      await document.fonts.ready;
      const background = getComputedStyle(document.body).backgroundColor;
      const canvas = await toCanvas(content.current, { pixelRatio: 2, backgroundColor: background });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const margin = 10;
      const scale = Math.min((pdf.internal.pageSize.getWidth() - margin * 2) / canvas.width,
        (pdf.internal.pageSize.getHeight() - margin * 2) / canvas.height);
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", margin, margin, canvas.width * scale, canvas.height * scale);
      pdf.save(filename + ".pdf");
    } catch {
      setError("Unable to export this calculation. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={download} disabled={pending}>{pending ? "Exporting…" : "Export PDF"}</Button>
        {error && <p role="alert" className="text-sm text-critical">{error}</p>}
      </div>
      <div ref={content} className="space-y-6 rounded-xl bg-background p-3">{children}</div>
    </div>
  );
}
