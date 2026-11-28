import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Typography } from "../typography";

export type ForgotPasswordProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "children"
> & {
  children?: ReactNode;
};

export function ForgotPassword({
  children = "Forgot password?",
  className,
  ...linkProps
}: ForgotPasswordProps) {
  return (
    <a {...linkProps} className={className}>
      <Typography variant="description3">{children}</Typography>
    </a>
  );
}
