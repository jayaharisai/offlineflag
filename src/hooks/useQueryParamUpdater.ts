"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";

/**
 * Returns a function that sets, changes or removes `?name=value` parameters in the URL and
 * re-renders the page with them. It goes through the Next.js router, because a plain
 * `window.history` write is undone the next time the router refreshes (for example after a Server
 * Action). Passing `null` or an empty string removes a parameter; other parameters are kept.
 */
export function useQueryParamUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const update = useCallback(
    (changes: Record<string, string | null>) => {
      const params = new URLSearchParams(window.location.search);
      for (const [name, value] of Object.entries(changes)) {
        if (value === null || value === "") params.delete(name);
        else params.set(name, value);
      }
      const search = params.toString();
      startTransition(() => {
        router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
      });
    },
    [pathname, router],
  );

  return { update, isPending };
}
