"use client";

import { useFormStatus } from "react-dom";
import { deleteCalculationAction } from "@/app/actions/calculations";
import { Button } from "@/components/ui/button";

function DeleteButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" variant="outline" disabled={pending} className="text-critical">{pending ? "Deleting…" : "Delete calculation"}</Button>;
}

export function DeleteForm({ id }: { id: string }) {
  return (
    <form action={deleteCalculationAction} onSubmit={(event) => {
      if (!window.confirm("Delete this calculation from your history?")) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <DeleteButton />
    </form>
  );
}
