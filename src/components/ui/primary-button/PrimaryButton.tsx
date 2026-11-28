import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  ReactNode,
} from "react";
import { Typography } from "../typography";
import styles from "./PrimaryButton.module.css";

export type PrimaryButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "children" | "width"
> & {
  children: ReactNode;
  width?: CSSProperties["width"];
};

export function PrimaryButton({
  children,
  className,
  style,
  type = "button",
  width,
  ...buttonProps
}: PrimaryButtonProps) {
  const buttonClassName = [styles.button, className]
    .filter(Boolean)
    .join(" ");
  const buttonStyle = {
    ...style,
    ...(width === undefined ? {} : { width }),
  };

  return (
    <button
      {...buttonProps}
      className={buttonClassName}
      style={buttonStyle}
      type={type}
    >
      <Typography variant="buttonText">{children}</Typography>
    </button>
  );
}
