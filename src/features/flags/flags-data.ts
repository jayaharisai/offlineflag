import type { EnvironmentTargeting } from "./targeting-types";

export type FlagRow = {
  id: string;
  projectId: string;
  key: string;
  name: string;
  description: string;
  tags: string[];
  /** Value type of the flag: boolean, string, number or json. */
  variant: string;
  /** Values a string, number or JSON flag can serve; empty for boolean. */
  variations: string[];
  /** Whether the flag is switched on. */
  enabled: boolean;
  maintainer: string;
  /** ISO timestamp of when the flag was created. */
  createdAt: string;
  createdBy: string;
  /** How the flag is served in each environment, keyed by environment id. */
  environments: Record<string, EnvironmentTargeting>;
};
