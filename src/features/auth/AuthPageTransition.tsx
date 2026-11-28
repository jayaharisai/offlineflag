import { ViewTransition, type ReactNode } from "react";

export function AuthPageTransition({
  children,
}: {
  children: ReactNode;
}) {
  const directions = {
    "auth-forward": "auth-forward",
    "auth-back": "auth-back",
    default: "none",
  };

  return (
    <ViewTransition
      name="auth-form-panel"
      default="none"
      enter={directions}
      exit={directions}
    >
      {children}
    </ViewTransition>
  );
}
