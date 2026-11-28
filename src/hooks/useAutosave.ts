"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";

export type AutosaveStatus = "saved" | "saving" | "invalid" | "error";

export type AutosaveResult = { ok: true } | { ok: false; message: string };

export type UseAutosaveOptions<Values> = {
  /** The values as they are saved right now. */
  initial: Values;
  /** Saves the values, for example by calling a Server Action. */
  save: (values: Values) => Promise<AutosaveResult>;
  /** Values that fail this are not saved and show `invalidMessage`. */
  isValid?: (values: Values) => boolean;
  invalidMessage?: string;
  delayMs?: number;
};

const sameValues = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Saves a form by itself shortly after the user stops typing. Saves run one after another so an
 * older one can never overwrite a newer one, a failed save shows a toast, and anything still
 * waiting is saved when the form goes away. `flush` saves at once and says whether everything is
 * saved, for a Done button or before closing a dialog.
 */
export function useAutosave<Values>({
  initial,
  save,
  isValid,
  invalidMessage = "Fix the highlighted field to save changes.",
  delayMs = 600,
}: UseAutosaveOptions<Values>) {
  const { showToast } = useToast();
  const [values, setValuesState] = useState(initial);
  const [status, setStatus] = useState<AutosaveStatus>("saved");
  const latest = useRef(initial);
  const lastSaved = useRef(initial);
  const inflight = useRef<Promise<void>>(Promise.resolve());
  const timer = useRef<number | undefined>(undefined);
  // The newest callbacks, so a save that starts later still uses current ones.
  const callbacks = useRef({ save, isValid });
  useEffect(() => {
    callbacks.current = { save, isValid };
  });

  const persist = useCallback(() => {
    inflight.current = inflight.current.then(async () => {
      const next = latest.current;
      if (callbacks.current.isValid && !callbacks.current.isValid(next)) {
        setStatus("invalid");
        return;
      }
      if (sameValues(next, lastSaved.current)) {
        setStatus("saved");
        return;
      }
      setStatus("saving");
      const result = await callbacks.current.save(next);
      if (result.ok) {
        lastSaved.current = next;
        setStatus("saved");
      } else {
        setStatus("error");
        showToast(result.message);
      }
    });
    return inflight.current;
  }, [showToast]);

  // Changes still waiting when the form goes away are saved instead of lost.
  useEffect(
    () => () => {
      if (timer.current !== undefined) {
        window.clearTimeout(timer.current);
        void persist();
      }
    },
    [persist],
  );

  // Closing the tab or reloading can cut a save short. While one is pending the browser asks first,
  // and hiding the tab sends the pending save right away instead of waiting out the delay.
  useEffect(() => {
    if (status !== "saving") return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const sendNow = () => {
      if (document.visibilityState !== "hidden" || timer.current === undefined) return;
      window.clearTimeout(timer.current);
      timer.current = undefined;
      void persist();
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", sendNow);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("visibilitychange", sendNow);
    };
  }, [status, persist]);

  const setValues = (next: Values) => {
    setValuesState(next);
    latest.current = next;
    window.clearTimeout(timer.current);
    setStatus(callbacks.current.isValid && !callbacks.current.isValid(next) ? "invalid" : "saving");
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      void persist();
    }, delayMs);
  };

  /** Saves right now. Resolves true when everything is saved and valid. */
  const flush = async () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    await persist();
    return sameValues(latest.current, lastSaved.current);
  };

  const statusText = {
    saved: "All changes saved.",
    saving: "Saving...",
    invalid: invalidMessage,
    error: "Could not save changes.",
  }[status];

  return { values, setValues, status, statusText, flush };
}
