import { startTransition, type FormEvent } from "react";

/** Sends the form without React's automatic reset, so an error does not clear what was typed. */
export const submitInPlace = (action: (form: FormData) => void) => (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  startTransition(() => action(form));
};
