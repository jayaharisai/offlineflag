"use client";

import { useCountUp } from "../../hooks/useCountUp";

/** A number that counts up from 0 as soon as it appears. `decimals` shows tenths, for values like 0.1. */
export function CountValue({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const scale = 10 ** decimals;
  const shown = useCountUp(Math.round(value * scale), true, 1500);
  return (
    <>
      {(shown / scale).toFixed(decimals)}
      {suffix}
    </>
  );
}
