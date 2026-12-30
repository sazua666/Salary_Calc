import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <Card className="p-6">
      <h1 className="text-2xl font-medium tracking-[-0.02em]">Calculation unavailable</h1>
      <Link href="/dashboard" className="mt-3 inline-block text-sm text-secondary hover:underline">Return to history</Link>
    </Card>
  );
}
