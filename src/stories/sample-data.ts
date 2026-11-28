// Sample data used only by Storybook stories. The app itself ships with no sample data.
import type { SideMenuWorkspace } from "../components/ui/side-menu-bar";
import type { FlagRow } from "../features/flags/flags-data";

export const sampleFlags: FlagRow[] = [
  {
    key: "checkout-flow",
    id: "flag-1",
    tags: [],
    projectId: "project-1",
    variant: "boolean",
    variations: [],
    enabled: true,
    name: "Checkout flow",
    maintainer: "admin@example.com",
    description: "Gradually enable the updated checkout flow.",
    createdAt: "2026-01-15T10:00:00.000Z",
    createdBy: "admin@example.com",
    environments: {
      development: { enabled: true, percentage: 100, rules: [] },
      production: { enabled: false, percentage: 0, rules: [] },
      preproduction: { enabled: true, percentage: 50, rules: [] },
      beta: { enabled: true, percentage: 25, rules: [] },
    },
  },
  {
    key: "new-dashboard",
    id: "flag-2",
    tags: [],
    projectId: "project-1",
    variant: "boolean",
    variations: [],
    enabled: false,
    name: "New dashboard",
    maintainer: "admin@example.com",
    description: "Preview the refreshed dashboard before a full release.",
    createdAt: "2026-01-20T10:00:00.000Z",
    createdBy: "admin@example.com",
    environments: {
      development: { enabled: false, percentage: 0, rules: [] },
      production: { enabled: false, percentage: 0, rules: [] },
      preproduction: { enabled: true, percentage: 20, rules: [] },
      beta: { enabled: true, percentage: 80, rules: [] },
    },
  },
];

export const sampleWorkspaces: SideMenuWorkspace[] = [
  {
    id: "acme",
    label: "Acme",
    projects: [
      { value: "web", label: "Web app", icon: "/icons/projects.svg" },
      { value: "mobile", label: "Mobile app", icon: "/icons/projects.svg" },
    ],
  },
  {
    id: "globex",
    label: "Globex",
    projects: [{ value: "api", label: "API", icon: "/icons/projects.svg" }],
  },
];
