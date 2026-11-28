import { ViewTransition, type ReactNode } from "react";

export function DashboardPageTransition({
  children,
  routeKey,
}: {
  children: ReactNode;
  routeKey: string;
}) {
  const directions = {
    "dashboard-forward": "dashboard-forward",
    "dashboard-back": "dashboard-back",
    "flag-detail-forward": "flag-detail-forward",
    "flag-detail-back": "flag-detail-back",
    default: "none",
  };

  return (
    <ViewTransition
      key={routeKey}
      default="none"
      enter={directions}
      exit={directions}
    >
      {children}
    </ViewTransition>
  );
}
