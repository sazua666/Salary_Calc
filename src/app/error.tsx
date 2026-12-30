"use client";

import Link from "next/link";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Button, buttonClass } from "@/components/ui/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <PageShell>
      <PageHeader eyebrow="Something went wrong" title="This page" accent="didn’t load.">
        Try again in a moment. Anything you saved to your history is not affected.
      </PageHeader>
      <p className="flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={retry}>Try again</Button>
        <Link href="/" className={buttonClass("outline")}>Go to the home page</Link>
      </p>
    </PageShell>
  );
}
