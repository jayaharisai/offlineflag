import { useId, type ComponentPropsWithoutRef } from "react";
import { Typography } from "../typography";
import styles from "./RememberMe.module.css";

export type RememberMeProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "type"
> & {
  label?: string;
};

export function RememberMe({
  className,
  id,
  label = "Remember me",
  ...inputProps
}: RememberMeProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const checkboxClassName = [styles.checkbox, className]
    .filter(Boolean)
    .join(" ");

  return (
    <label className={styles.container} htmlFor={inputId}>
      <input
        {...inputProps}
        className={checkboxClassName}
        id={inputId}
        type="checkbox"
      />
      <Typography variant="description2">{label}</Typography>
    </label>
  );
}
