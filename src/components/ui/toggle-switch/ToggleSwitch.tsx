import type { ButtonHTMLAttributes } from "react";
import { Typography } from "@/components/ui/typography";
import styles from "./ToggleSwitch.module.css";

export type ToggleSwitchProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "role" | "children"
> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function ToggleSwitch({
  checked,
  onCheckedChange,
  className,
  type = "button",
  ...props
}: ToggleSwitchProps) {
  const combinedClassName = [styles.toggle, checked ? styles.on : styles.off, className]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...props}
      aria-checked={checked}
      className={combinedClassName}
      onClick={() => onCheckedChange(!checked)}
      role="switch"
      type={type}
    >
      <span aria-hidden="true" className={styles.state}>
        <Typography as="span" variant="text">{checked ? "On" : "Off"}</Typography>
      </span>
      <span aria-hidden="true" className={styles.knob} />
    </button>
  );
}
