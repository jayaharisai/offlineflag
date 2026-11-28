"use client";

import { useState, type ReactNode } from "react";
import styles from "./SlideTransition.module.css";

export type SlideTransitionProps = {
  /** Identifies the current content; changing it replays the animation. */
  activeId: string;
  /** Ids in display order, used to slide in the direction of travel. */
  order: readonly string[];
  children: ReactNode;
  className?: string;
};

type Motion = "none" | "forward" | "back";

/** Remounts its content when `activeId` changes and slides/fades it in (not on first render). */
export function SlideTransition({ activeId, order, children, className }: SlideTransitionProps) {
  const [previousId, setPreviousId] = useState(activeId);
  const [motion, setMotion] = useState<Motion>("none");

  if (previousId !== activeId) {
    setMotion(order.indexOf(activeId) > order.indexOf(previousId) ? "forward" : "back");
    setPreviousId(activeId);
  }

  const motionClass =
    motion === "forward" ? styles.forward : motion === "back" ? styles.back : "";

  return (
    <div className={[motionClass, className].filter(Boolean).join(" ")} key={activeId}>
      {children}
    </div>
  );
}
