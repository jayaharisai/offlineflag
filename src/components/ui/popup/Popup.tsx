"use client";

import Image from "next/image";
import {
  useLayoutEffect,
  useRef,
  useId,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { typographyClasses } from "../typography";
import styles from "./Popup.module.css";

export type PopupProps = {
  children?: ReactNode;
  className?: string;
  dialogRef?: RefObject<HTMLDialogElement | null>;
  gap?: CSSProperties["gap"];
  height?: CSSProperties["height"];
  onCloseRequest: () => void;
  onClosed?: () => void;
  open: boolean;
  /** Shows an X button in the top-right corner that requests close. */
  showCloseButton?: boolean;
  padding?: CSSProperties["padding"];
  title: string;
  width?: CSSProperties["width"];
};

export function Popup({
  children,
  className,
  dialogRef,
  gap = 20,
  height,
  onCloseRequest,
  onClosed,
  open,
  showCloseButton = false,
  padding = 24,
  title,
  width = 600,
}: PopupProps) {
  const titleId = useId();
  const internalDialogRef = useRef<HTMLDialogElement>(null);
  const popupRef = dialogRef ?? internalDialogRef;
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isClosingRef = useRef(false);

  useLayoutEffect(() => {
    const dialog = popupRef.current;
    if (!dialog) return;

    if (open) {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
      isClosingRef.current = false;
      dialog.classList.remove(styles.isClosing);
      if (!dialog.open) dialog.showModal();
      return;
    }

    if (!dialog.open || isClosingRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.classList.remove(styles.isClosing);
      dialog.close();
      return;
    }

    isClosingRef.current = true;
    dialog.classList.remove(styles.isOpen);
    dialog.classList.add(styles.isClosing);
    closeTimerRef.current = setTimeout(() => {
      dialog.close();
      dialog.classList.remove(styles.isClosing);
      closeTimerRef.current = null;
      isClosingRef.current = false;
    }, 300);
  }, [open, popupRef]);

  useLayoutEffect(
    () => () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    },
    [],
  );

  const popupClassName = [
    styles.popup,
    open && styles.isOpen,
    className,
  ].filter(Boolean).join(" ");

  return (
    <dialog
      aria-labelledby={titleId}
      className={popupClassName}
      onCancel={(event) => {
        event.preventDefault();
        onCloseRequest();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        ) {
          onCloseRequest();
        }
      }}
      onClose={onClosed}
      ref={popupRef}
      style={{ gap, height, padding, width }}
    >
      <h2 className={`${styles.title} ${typographyClasses.heading1}`} id={titleId}>
        {title}
      </h2>
      {showCloseButton && (
        <button
          aria-label="Close"
          className={styles.closeButton}
          onClick={onCloseRequest}
          type="button"
        >
          <Image alt="" aria-hidden="true" height={12} src="/icons/close.svg" width={12} />
        </button>
      )}
      {children}
    </dialog>
  );
}
