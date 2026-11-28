"use client";

import { useState } from "react";

/**
 * Open/close state for a dialog that can work on one item (for example the account being edited).
 * `formKey` changes on every open: give it to the dialog as a React `key` so its form starts fresh.
 */
export function useDialogState<Item = never>() {
  const [isOpen, setIsOpen] = useState(false);
  const [item, setItem] = useState<Item | null>(null);
  const [formKey, setFormKey] = useState(0);

  return {
    isOpen,
    item,
    formKey,
    /** Opens the dialog for `next`, or for a new item when called without one. */
    openWith: (next: Item | null = null) => {
      setItem(next);
      setFormKey((current) => current + 1);
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
  };
}
