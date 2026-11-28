"use client";

import { useActionState } from "react";
import { useToast } from "@/components/ui/toast";
import {
  initialFormActionState,
  type FormAction,
  type FormActionState,
} from "@/lib/actions/form-state";

/**
 * `useActionState` for a form Server Action, with the app's usual feedback: a green toast with
 * `successMessage` when it saved, and the first field error (or the form message) as a red toast
 * when it did not. `onSaved` runs after a success, for example to close a dialog.
 */
export function useToastedFormAction(
  action: FormAction,
  { successMessage, onSaved }: { successMessage?: string; onSaved?: (savedId: string) => void } = {},
) {
  const { showToast } = useToast();

  return useActionState(async (previous: FormActionState, formData: FormData) => {
    const result = await action(previous, formData);
    if (result.savedId) {
      if (successMessage) showToast(successMessage, { variant: "success" });
      onSaved?.(result.savedId);
    } else {
      const [firstFieldError] = Object.values(result.errors);
      const message = firstFieldError ?? result.message;
      if (message) showToast(message);
    }
    return result;
  }, initialFormActionState);
}
