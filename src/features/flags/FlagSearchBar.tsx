"use client";

import { useEffect, useRef, useState } from "react";
import { SearchBar } from "@/components/ui/search-bar";
import { useQueryParamUpdater } from "@/hooks/useQueryParamUpdater";

const SEARCH_DELAY_MS = 300;

/** Searches the flags on the server: typing updates `?q=` shortly after the last key and goes back to page 1. */
export function FlagSearchBar({ initialQuery }: { initialQuery: string }) {
  const { update } = useQueryParamUpdater();
  const [value, setValue] = useState(initialQuery);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <SearchBar
      aria-label="Search flags"
      onChange={(event) => {
        const next = event.currentTarget.value;
        setValue(next);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => update({ q: next.trim(), page: null }), SEARCH_DELAY_MS);
      }}
      placeholder="Search flags by name, description or key"
      value={value}
    />
  );
}
