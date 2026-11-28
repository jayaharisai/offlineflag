const dashboardPageOrder = ["sdk-integration", "flags", "settings", "help"];

export type DashboardTransitionType = "dashboard-forward" | "dashboard-back";

export function getDashboardTransitionType(
  currentPageId: string | undefined,
  targetPageId: string,
): DashboardTransitionType {
  const currentIndex = dashboardPageOrder.indexOf(currentPageId ?? "flags");
  const targetIndex = dashboardPageOrder.indexOf(targetPageId);

  return targetIndex >= currentIndex ? "dashboard-forward" : "dashboard-back";
}
