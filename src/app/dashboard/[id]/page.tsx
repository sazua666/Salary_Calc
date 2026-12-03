import Link from "next/link";
import { notFound } from "next/navigation";
import { savedDate } from "@/lib/format-calculation";
import { requirePageUser } from "@/lib/server/access";
import { getCalculation } from "@/lib/server/calculations";
import { countries, profileLabels, recordIdSchema } from "@/tax/engine/schemas";
import { DeleteForm } from "./DeleteForm";
import { SavedCalculationDetails } from "../SavedCalculationDetails";

export default async function CalculationDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser("/dashboard");
  const id = recordIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const item = await getCalculation(user.id, id.data);
  if (!item) notFound();
  const { country } = item;
  return (
    <>
      <Link className="text-sm font-bold text-primary hover:underline" href="/dashboard">← History</Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{countries[country].label} · {item.taxYear}</h1>
          <p className="mt-1 text-text-secondary">{profileLabels[item.profile]} · Saved {savedDate(item.createdAt)}</p>
        </div>
        <DeleteForm id={item.id} />
      </header>
      <SavedCalculationDetails item={item} />
    </>
  );
}
