import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requirePageUser } from "@/lib/server/access";
import { getCalculation } from "@/lib/server/calculations";
import { countries, profileLabels, recordIdSchema } from "@/tax/engine/schemas";
import { DeleteForm } from "@/components/history/DeleteForm";
import { SavedCalculationDetails } from "@/components/history/SavedCalculationDetails";
import { SavedDate } from "@/components/history/SavedDate";

export default async function CalculationDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser("/dashboard");
  const id = recordIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const item = await getCalculation(user.id, id.data);
  if (!item) notFound();
  const { country } = item;
  return (
    <>
      <Link className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-secondary hover:underline" href="/dashboard"><ChevronLeft size={18} aria-hidden="true" /> History</Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.02em]">{countries[country].label} · {item.taxYear}</h1>
          <p className="mt-1 text-text-secondary">{profileLabels[item.profile]} · Saved <SavedDate iso={item.createdAt} /></p>
        </div>
        <DeleteForm id={item.id} />
      </header>
      <SavedCalculationDetails item={item} />
    </>
  );
}
