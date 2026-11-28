"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { FlagRow } from "./flags-data";

type FlagsView = {
  /** The search the page was loaded with (the server already filtered the flags by it). */
  searchQuery: string;
  /** The flags on the current page. */
  visibleFlags: FlagRow[];
  /** The ticked flags that are on the current page. */
  selectedFlags: FlagRow[];
  isSelected: (key: string) => boolean;
  setSelected: (key: string, selected: boolean) => void;
};

const FlagsViewContext = createContext<FlagsView | null>(null);

/**
 * Shares the current page of flags, the search they were found with and the ticked rows between the
 * table and the Delete button, which sit in different parts of the page. Searching and paging
 * happen on the server (URL `?q=` and `?page=`); this only remembers which rows are ticked.
 */
export function FlagsViewProvider({
  flags,
  searchQuery,
  children,
}: {
  flags: FlagRow[];
  searchQuery: string;
  children: ReactNode;
}) {
  const [keys, setKeys] = useState<ReadonlySet<string>>(new Set());

  const value: FlagsView = {
    searchQuery,
    visibleFlags: flags,
    // Flags on other pages or removed by a search are not selected, so Delete never acts on a flag
    // the user cannot see.
    selectedFlags: flags.filter((flag) => keys.has(flag.key)),
    isSelected: (key) => keys.has(key),
    setSelected: (key, selected) => {
      const next = new Set(keys);
      if (selected) next.add(key);
      else next.delete(key);
      setKeys(next);
    },
  };

  return <FlagsViewContext value={value}>{children}</FlagsViewContext>;
}

export function useFlagsView(): FlagsView {
  const context = useContext(FlagsViewContext);
  if (!context) throw new Error("useFlagsView must be used inside FlagsViewProvider.");
  return context;
}
