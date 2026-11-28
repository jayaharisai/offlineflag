/** Hand-written examples shown in the API reference. Keep them in step with src/lib/api/openapi.ts. */
export const sampleFlag = {
  key: "new-checkout",
  name: "New checkout",
  description: "The redesigned checkout flow.",
  variant: "boolean",
  variations: [],
  enabled: true,
  tags: ["checkout"],
  maintainer: "Dana",
  created_at: "2026-03-02T09:14:00.000Z",
  updated_at: "2026-03-18T16:40:00.000Z",
  environments: {
    production: {
      enabled: true,
      percentage: 25,
      rules: [{ id: "r1", attribute: "country", operator: "equals", values: ["IN"], serve: "true" }],
    },
    staging: { enabled: true, percentage: 100, rules: [] },
  },
};

const page = (data: unknown, next: string | null = null) => ({ data, meta: { count: Array.isArray(data) ? data.length : 1, next_cursor: next } });

const logEvent = {
  id: "1042",
  at: "2026-03-18T16:40:00.000Z",
  actor: "dana@example.com",
  action: "flag.targeting_saved",
  target: { type: "flag", id: "9b2f…" },
  flag_key: "new-checkout",
  details: { name: "New checkout" },
};

/** An example answer per operation, keyed by operationId. */
export const sampleResponses: Record<string, unknown> = {
  getMe: {
    data: {
      key: { id: "3c1d…", name: "Production server", scopes: ["flags:read"] },
      project: { id: "7e44…", key: "web-app", name: "Web app" },
      account: { id: "a0f2…", key: "acme", name: "Acme" },
    },
  },
  listEnvironments: { data: [{ key: "production", name: "Production", description: "", color: "#0370FF", created_at: "2026-03-01T10:00:00.000Z" }] },
  listFlags: page([sampleFlag], "eyJhZnRlciI6Im5ldy1jaGVja291dCJ9"),
  getFlag: { data: sampleFlag },
  evaluateFlag: { data: { key: "new-checkout", environment: "production", value: true, variation: "true", reason: "rule", rule_id: "r1" } },
  listFlagLogs: page([logEvent]),
  listLogs: page([logEvent]),
};

/** Example query strings for the curl example of each operation. */
export const sampleQueries: Record<string, string> = {
  listFlags: "?environment=production&limit=100",
  evaluateFlag: "?environment=production&user_id=u_1842&attr.country=IN",
  listFlagLogs: "?limit=20",
  listLogs: "?action=flag.*&limit=20",
};

export const samplePathValues: Record<string, string> = { key: "new-checkout" };

/** The same request in several languages, for the quick start. `base` is the address of the Offlineflag server. */
export const quickStartExamples = (base: string) => [
  {
    label: "curl",
    code: `curl ${base}/api/v1/flags/new-checkout/evaluate \\\n  -G -d environment=production -d user_id=u_1842 \\\n  -H "Authorization: Bearer $OFFLINEFLAG_KEY"`,
  },
  {
    label: "JavaScript (Node 18+)",
    code: `const response = await fetch(\n  "${base}/api/v1/flags/new-checkout/evaluate?environment=production&user_id=u_1842",\n  { headers: { Authorization: \`Bearer \${process.env.OFFLINEFLAG_KEY}\` } },\n);\nconst { data } = await response.json();\nif (data.value) { /* show the new checkout */ }`,
  },
  {
    label: "Python",
    code: `import os, requests\n\nresponse = requests.get(\n    "${base}/api/v1/flags/new-checkout/evaluate",\n    params={"environment": "production", "user_id": "u_1842"},\n    headers={"Authorization": f"Bearer {os.environ['OFFLINEFLAG_KEY']}"},\n    timeout=2,\n)\nif response.json()["data"]["value"]:\n    pass  # show the new checkout`,
  },
  {
    label: "Go",
    code: `req, _ := http.NewRequest("GET", "${base}/api/v1/flags/new-checkout/evaluate?environment=production&user_id=u_1842", nil)\nreq.Header.Set("Authorization", "Bearer "+os.Getenv("OFFLINEFLAG_KEY"))\nres, err := http.DefaultClient.Do(req)\n// decode res.Body into {"data": {"value": ...}}`,
  },
];
