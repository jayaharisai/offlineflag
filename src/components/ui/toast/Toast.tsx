"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Typography } from "@/components/ui/typography";
import styles from "./Toast.module.css";

export type ToastVariant = "error" | "success";

export type ToastOptions = { variant?: ToastVariant };

type ToastContextValue = {
  showToast: (message: string, options?: ToastOptions) => void;
};

type ActiveToast = {
  id: number;
  message: string;
  variant: ToastVariant;
  leaving: boolean;
};

const EXIT_MS = 260;
const MIN_VISIBLE_MS = 2000;
const MAX_VISIBLE_MS = 5000;

const ToastContext = createContext<ToastContextValue | null>(null);

/** Longer messages stay a little longer, clamped to 2–5 seconds. */
function visibleDuration(message: string) {
  return Math.min(MAX_VISIBLE_MS, Math.max(MIN_VISIBLE_MS, 1500 + message.length * 45));
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>.");
  return context;
}

/** Shows one toast at a time: a black rectangle that slides up from the bottom, waits, then slides down. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nextId = useRef(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const showToast = useCallback((message: string, options: ToastOptions = {}) => {
    clearTimers();
    const id = nextId.current++;
    setToast({ id, message, variant: options.variant ?? "error", leaving: false });
    timers.current.push(
      setTimeout(() => {
        setToast((current) => (current?.id === id ? { ...current, leaving: true } : current));
        timers.current.push(
          setTimeout(() => {
            setToast((current) => (current?.id === id ? null : current));
          }, EXIT_MS),
        );
      }, visibleDuration(message)),
    );
  }, []);

  // Promote to the top layer so the toast also appears above open modal dialogs.
  useLayoutEffect(() => {
    const element = popoverRef.current;
    if (!element || typeof element.showPopover !== "function") return;
    if (toast && !element.matches(":popover-open")) element.showPopover();
    if (!toast && element.matches(":popover-open")) element.hidePopover();
  }, [toast]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.viewport} popover="manual" ref={popoverRef}>
        {toast && (
          <div
            className={`${styles.toast} ${toast.leaving ? styles.leaving : styles.entering}`}
            key={toast.id}
            role={toast.variant === "error" ? "alert" : "status"}
          >
            <span
              aria-hidden="true"
              className={`${styles.dot} ${toast.variant === "error" ? styles.errorDot : styles.successDot}`}
            />
            <Typography as="span" className={styles.message} variant="text">
              {toast.message}
            </Typography>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
