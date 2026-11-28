"use client";

import { useCallback, useState } from "react";
import { useQueryParamUpdater } from "./useQueryParamUpdater";

/**
 * Keeps the active tab in sync with a `?tab=` query parameter so a reload
 * restores it. Pass the value read on the server as `initialId`.
 */
export function useQueryTab<T extends string>(
  validIds: readonly T[],
  initialId: string | undefined,
  fallbackId: T,
  param = "tab",
) {
  const { update } = useQueryParamUpdater();
  const [activeId, setActiveId] = useState<T>(
    validIds.find((id) => id === initialId) ?? fallbackId,
  );

  const select = useCallback(
    (id: T) => {
      // The tab changes immediately; the URL follows in the background.
      setActiveId(id);
      update({ [param]: id });
    },
    [param, update],
  );

  return [activeId, select] as const;
}
