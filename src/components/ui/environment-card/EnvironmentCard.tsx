import type { ButtonHTMLAttributes, CSSProperties } from "react";
import { Typography } from "@/components/ui/typography";
import styles from "./EnvironmentCard.module.css";

export type EnvironmentCardProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> & {
  /** Environment name shown next to the dot. */
  label: string;
  /** Color of the dot; also used as the border color when active. */
  color: string;
  active?: boolean;
};

export function EnvironmentCard({
  label,
  color,
  active = false,
  className,
  style,
  type = "button",
  ...props
}: EnvironmentCardProps) {
  const combinedClassName = [
    styles.card,
    active ? styles.active : styles.inactive,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...props}
      aria-pressed={active}
      className={combinedClassName}
      style={{ ...style, "--environment-color": color } as CSSProperties}
      type={type}
    >
      <span
        aria-hidden="true"
        className={styles.dot}
        style={{ backgroundColor: color }}
      />
      <Typography as="span" className={styles.label} variant="text">
        {label}
      </Typography>
    </button>
  );
}
