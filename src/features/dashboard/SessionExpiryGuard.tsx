"use client";

import { useEffect } from "react";

// setTimeout cannot wait longer than this (about 24.8 days), so long sessions check again.
const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * Sends the tab to the sign-in page the moment the session ends, without waiting for a
 * reload. Timers can pause while a laptop sleeps or a tab is hidden, so it also checks
 * when the tab becomes visible or focused again. The server still checks every request.
 */
export function SessionExpiryGuard({ expiresAt }: { expiresAt: number }) {
  useEffect(() => {
    let timer: number | undefined;

    const check = () => {
      const remaining = expiresAt - Date.now();
      if (remaining <= 0) {
        // A full navigation drops all client state, and the server finds no valid session.
        window.location.replace("/signin");
        return;
      }
      timer = window.setTimeout(check, Math.min(remaining, MAX_TIMEOUT_MS));
    };
    const checkNow = () => {
      window.clearTimeout(timer);
      check();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") checkNow();
    };

    check();
    window.addEventListener("focus", checkNow);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", checkNow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [expiresAt]);

  return null;
}
