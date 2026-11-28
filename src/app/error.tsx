"use client";

import { SecondaryButton } from "@/components/ui/secondary-button";
import { ErrorPanel } from "@/features/errors/ErrorPanel";

/** Shown when a page fails while rendering. The details are in the server log, not on screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorPanel
      action={<SecondaryButton onClick={reset}>Try again</SecondaryButton>}
      title="Something went wrong"
    >
      The page could not be loaded. Try again, and if it keeps happening contact the administrator
      {error.digest ? ` with this code: ${error.digest}` : ""}.
    </ErrorPanel>
  );
}
