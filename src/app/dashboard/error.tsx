"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <Card className="p-6" role="alert">
      <h1 className="text-xl font-medium tracking-[-0.02em]">History is temporarily unavailable</h1>
      <Button className="mt-4" onClick={retry}>Try again</Button>
    </Card>
  );
}
