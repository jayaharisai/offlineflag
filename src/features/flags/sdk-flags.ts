import { query } from "@/lib/db/postgres";

export type SdkFlag = {
  key: string;
  variant: string;
  variations: string[];
  /** The flag's overall switch; a flag that is off is off everywhere. */
  enabled: boolean;
  /** On/off and rollout per environment, keyed by the environment's key (for example "production"). */
  /** Rules are checked in order (first match wins); then `percentage` of users get the "on" value. */
  environments: Record<string, { enabled: boolean; percentage: number; rules: unknown[] }>;
};

/** Everything an SDK needs for one project, in a stable order. */
export async function listFlagsForSdk(projectId: string): Promise<SdkFlag[]> {
  return query<SdkFlag>(
    `select f.key, f.variant, f.variations, f.enabled,
            coalesce(
              (select jsonb_object_agg(e.key, jsonb_build_object('enabled', s.enabled, 'percentage', s.percentage, 'rules', s.rules))
                 from flag_environment_states s join environments e on e.id = s.environment_id
                where s.flag_id = f.id),
              '{}'::jsonb
            ) as environments
       from flags f where f.project_id = $1 order by f.key limit 5000`,
    [projectId],
  );
}
