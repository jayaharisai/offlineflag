import type { ComponentProps } from "react";
import { PrimaryButton } from "../primary-button";
import styles from "./SecondaryButton.module.css";

export type SecondaryButtonProps = ComponentProps<typeof PrimaryButton>;

export function SecondaryButton({ className, ...props }: SecondaryButtonProps) {
  const combinedClassName = [styles.button, className]
    .filter(Boolean)
    .join(" ");

  return <PrimaryButton {...props} className={combinedClassName} />;
}
