"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Typography } from "@/components/ui/typography";
import type { EnvironmentOption } from "@/features/environments/environment-types";
import styles from "./EnvironmentPicker.module.css";

export type EnvironmentPickerProps = {
  /** The environments that can still be added as columns. */
  available: EnvironmentOption[];
  /** How many environments the project has in total (to tell "none yet" from "all added"). */
  totalEnvironments: number;
  /** False when no project exists yet. */
  hasProject: boolean;
  onSelect: (option: EnvironmentOption) => void;
};

/** The "+" button in the flags table header and the menu of environments it opens. */
export function EnvironmentPicker({ available, totalEnvironments, hasProject, onSelect }: EnvironmentPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  // The menu is placed with `position: fixed` from the button's spot, because the table's scroll
  // container would clip a menu taller than a short table.
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number; maxHeight: number } | null>(
    null,
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const toggleMenu = () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const top = rect.bottom + 6;
      setMenuPosition({
        top,
        right: window.innerWidth - rect.right,
        maxHeight: Math.min(260, window.innerHeight - top - 12),
      });
    }
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    // A fixed menu would drift away from its button, so it closes when the page moves.
    const close = (event: Event) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) return;
      setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen]);

  const emptyMessage = !hasProject ? (
    "Create a project to add environments."
  ) : totalEnvironments === 0 ? (
    <>
      This project has no environments yet.{" "}
      <Link className={styles.emptyLink} href="/dashboard/settings?tab=environments">
        Create one in Settings
      </Link>
      .
    </>
  ) : (
    "All environments are added."
  );

  return (
    <div className={styles.picker} ref={rootRef}>
      <button
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Add environment"
        className={styles.addButton}
        onClick={toggleMenu}
        ref={triggerRef}
        type="button"
      >
        <Image src="/icons/add.svg" alt="" aria-hidden="true" width={10} height={10} />
      </button>
      {isOpen && available.length === 0 && menuPosition && (
        <div className={styles.menu} role="status" style={menuPosition}>
          <Typography as="p" className={styles.empty} variant="description">
            {emptyMessage}
          </Typography>
        </div>
      )}
      {isOpen && available.length > 0 && menuPosition && (
        <div aria-label="Add environment" className={styles.menu} role="menu" style={menuPosition}>
          {available.map((option) => (
            <button
              className={styles.option}
              key={option.id}
              onClick={() => {
                onSelect(option);
                setIsOpen(false);
              }}
              role="menuitem"
              type="button"
            >
              <span aria-hidden="true" className={styles.dot} style={{ backgroundColor: option.color }} />
              <Typography as="span" variant="text">{option.label}</Typography>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
