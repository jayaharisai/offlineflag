import type { ComponentProps } from "react";
import { PrimaryButton } from "../primary-button";
import styles from "./OutlineButton.module.css";

export type OutlineButtonProps = ComponentProps<typeof PrimaryButton>;

/** Same size, typography and width behavior as `PrimaryButton`, drawn as a black outline on white. */
export function OutlineButton({ className, ...props }: OutlineButtonProps) {
  const combinedClassName = [styles.button, className].filter(Boolean).join(" ");

  return <PrimaryButton {...props} className={combinedClassName} />;
}
