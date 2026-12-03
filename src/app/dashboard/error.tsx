"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <Card className="p-6" role="alert">
      <h1 className="text-xl font-bold">History is temporarily unavailable</h1>
      <Button className="mt-4" onClick={reset}>Try again</Button>
    </Card>
  );
}
