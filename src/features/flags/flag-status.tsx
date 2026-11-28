"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui/toast";
import { setFlagStatus } from "@/app/actions/flags";

type FlagStatus = {
  enabled: boolean;
  /** True while a change is being saved; the switch waits so changes cannot overlap. */
  saving: boolean;
  setEnabled: (enabled: boolean) => void;
};

const FlagStatusContext = createContext<FlagStatus | null>(null);

/**
 * Holds a flag's on/off status for the whole details page, so the switch in the side panel and
 * the Targeting tab always agree. The change shows at once and is undone if saving fails.
 */
export function FlagStatusProvider({
  flagId,
  initialEnabled,
  children,
}: {
  flagId: string;
  initialEnabled: boolean;
  children: ReactNode;
}) {
  const { showToast } = useToast();
  const [enabled, setEnabledState] = useState(initialEnabled);
  const [saving, setSaving] = useState(false);

  const setEnabled = async (next: boolean) => {
    if (saving) return;
    setEnabledState(next);
    setSaving(true);
    const result = await setFlagStatus(flagId, next);
    setSaving(false);
    if (!result.ok) {
      setEnabledState(!next);
      showToast(result.message ?? "Could not change the flag status.");
    }
  };

  return <FlagStatusContext value={{ enabled, saving, setEnabled }}>{children}</FlagStatusContext>;
}

export function useFlagStatus(): FlagStatus {
  const context = useContext(FlagStatusContext);
  if (!context) throw new Error("useFlagStatus must be used inside FlagStatusProvider.");
  return context;
}
