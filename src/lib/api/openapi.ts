/**
 * The OpenAPI 3.1 description of the public API (v1). It is served at /api/v1/openapi.json and is the
 * source of truth for the API reference page, so change an endpoint and this file together.
 */
const errorResponse = (description: string) => ({
  description,
  content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
});

const flagKeyParameter = { name: "key", in: "path", required: true, schema: { type: "string", maxLength: 64 }, description: "The flag's key." };
const cursorParameter = { name: "cursor", in: "query", schema: { type: "string" }, description: "Paging: pass `meta.next_cursor` from the previous page." };
const limitParameter = (fallback: number, max: number) => ({
  name: "limit",
  in: "query",
  schema: { type: "integer", minimum: 1, maximum: max, default: fallback },
  description: `How many items to return (1 to ${max}).`,
});
const timeParameter = (name: string, description: string) => ({ name, in: "query", schema: { type: "string", format: "date-time" }, description });
const environmentParameter = (required: boolean, description: string) => ({ name: "environment", in: "query", required, schema: { type: "string" }, description });

const standardErrors = {
  "401": errorResponse("Missing or invalid access key."),
  "429": errorResponse("Rate limit reached. Wait for `Retry-After` seconds."),
  "500": errorResponse("Something went wrong on our side."),
  "503": errorResponse("The server is busy. Retry after `Retry-After` seconds."),
};

const list = (schema: object) => ({
  type: "object",
  required: ["data"],
  properties: {
    data: { type: "array", items: schema },
    meta: {
      type: "object",
      properties: { count: { type: "integer" }, next_cursor: { type: ["string", "null"] } },
    },
  },
});

export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Offlineflag API",
    version: "1.0.0",
    description:
      "Read your feature flags, evaluate them for a user, and read the audit log over plain HTTP. Every request is a GET with your access key as a Bearer token; the key decides which account and project you see.",
  },
  servers: [{ url: "/api/v1", description: "This server" }],
  security: [{ accessKey: [] }],
  tags: [
    { name: "Account", description: "Check a key." },
    { name: "Flags", description: "Read flags and evaluate them." },
    { name: "Logs", description: "Read the audit log. Needs the logs permission." },
  ],
  paths: {
    "/me": {
      get: {
        tags: ["Account"],
        operationId: "getMe",
        summary: "Who am I?",
        description: "Checks the access key and returns the account and project it belongs to, and what it may read.",
        responses: { "200": { description: "The key's account and project.", content: { "application/json": { schema: { $ref: "#/components/schemas/Me" } } } }, ...standardErrors },
      },
    },
    "/environments": {
      get: {
        tags: ["Flags"],
        operationId: "listEnvironments",
        summary: "List environments",
        responses: { "200": { description: "The project's environments.", headers: { ETag: { $ref: "#/components/headers/ETag" } }, content: { "application/json": { schema: list({ $ref: "#/components/schemas/Environment" }) } } }, "304": { description: "Not modified." }, ...standardErrors },
      },
    },
    "/flags": {
      get: {
        tags: ["Flags"],
        operationId: "listFlags",
        summary: "List flags",
        description: "The project's flags with their state in every environment, ordered by key. Send `If-None-Match` with the last `ETag` to get a cheap `304` when nothing changed.",
        parameters: [
          environmentParameter(false, "Only include this environment's state."),
          { name: "tag", in: "query", schema: { type: "string" }, description: "Only flags with this tag." },
          { name: "q", in: "query", schema: { type: "string" }, description: "Search name, key and description." },
          timeParameter("updated_since", "Only flags changed at or after this time."),
          limitParameter(100, 500),
          cursorParameter,
        ],
        responses: { "200": { description: "A page of flags.", headers: { ETag: { $ref: "#/components/headers/ETag" } }, content: { "application/json": { schema: list({ $ref: "#/components/schemas/Flag" }) } } }, "304": { description: "Not modified." }, "400": errorResponse("A parameter is not valid."), ...standardErrors },
      },
    },
    "/flags/{key}": {
      get: {
        tags: ["Flags"],
        operationId: "getFlag",
        summary: "Get one flag",
        description: "Everything about one flag: its values, tags, maintainer and its status, rollout and rules in every environment.",
        parameters: [flagKeyParameter],
        responses: { "200": { description: "The flag.", headers: { ETag: { $ref: "#/components/headers/ETag" } }, content: { "application/json": { schema: { type: "object", required: ["data"], properties: { data: { $ref: "#/components/schemas/Flag" } } } } } }, "304": { description: "Not modified." }, "404": errorResponse("No such flag in this project."), ...standardErrors },
      },
    },
    "/flags/{key}/evaluate": {
      get: {
        tags: ["Flags"],
        operationId: "evaluateFlag",
        summary: "Evaluate a flag for one user",
        description:
          "The server decides what this user gets, with the same rules as the language guides: an off flag or environment serves the off value, otherwise the first matching rule wins, otherwise the user's bucket is compared with the rollout percentage. Send attributes as `attr.<name>=<value>`.",
        parameters: [
          flagKeyParameter,
          environmentParameter(true, "The environment's key, for example `production`."),
          { name: "user_id", in: "query", schema: { type: "string", maxLength: 256 }, description: "The user's id. Required when the flag is rolled out to part of the traffic." },
          { name: "attr.country", in: "query", schema: { type: "string" }, description: "Example attribute. Send any attribute your rules use as `attr.<name>`." },
        ],
        responses: { "200": { description: "The decision.", content: { "application/json": { schema: { type: "object", required: ["data"], properties: { data: { $ref: "#/components/schemas/Evaluation" } } } } } }, "400": errorResponse("A parameter is not valid."), "404": errorResponse("No such flag in this project."), ...standardErrors },
      },
    },
    "/flags/{key}/logs": {
      get: {
        tags: ["Logs"],
        operationId: "listFlagLogs",
        summary: "A flag's change history",
        description: "Newest first. The key needs the `logs:read` permission.",
        parameters: [flagKeyParameter, { name: "action", in: "query", schema: { type: "string" }, description: "An action such as `flag.updated`, or a family such as `flag.*`." }, timeParameter("since", "Only events at or after this time."), timeParameter("until", "Only events before this time."), limitParameter(50, 100), cursorParameter],
        responses: { "200": { description: "A page of events.", content: { "application/json": { schema: list({ $ref: "#/components/schemas/LogEvent" }) } } }, "403": errorResponse("The key does not have the logs permission."), "404": errorResponse("No such flag in this project."), ...standardErrors },
      },
    },
    "/logs": {
      get: {
        tags: ["Logs"],
        operationId: "listLogs",
        summary: "The project's audit log",
        description: "Newest first. The key needs the `logs:read` permission.",
        parameters: [{ name: "action", in: "query", schema: { type: "string" }, description: "An action such as `flag.updated`, or a family such as `flag.*`." }, timeParameter("since", "Only events at or after this time."), timeParameter("until", "Only events before this time."), limitParameter(50, 100), cursorParameter],
        responses: { "200": { description: "A page of events.", content: { "application/json": { schema: list({ $ref: "#/components/schemas/LogEvent" }) } } }, "403": errorResponse("The key does not have the logs permission."), ...standardErrors },
      },
    },
  },
  components: {
    securitySchemes: { accessKey: { type: "http", scheme: "bearer", description: "An access key from Settings → Access keys, for example `ofk_…`." } },
    headers: { ETag: { description: "Identifies this version of the data. Send it back as `If-None-Match`.", schema: { type: "string" } } },
    schemas: {
      Error: { type: "object", required: ["error"], properties: { error: { type: "object", required: ["code", "message", "request_id"], properties: { code: { type: "string", enum: ["unauthorized", "forbidden", "not_found", "invalid_request", "rate_limited", "overloaded", "server_error"] }, message: { type: "string" }, request_id: { type: "string", description: "Quote this when asking for help." } } } } },
      Me: { type: "object", properties: { data: { type: "object", properties: { key: { type: "object", properties: { id: { type: "string" }, name: { type: "string" }, scopes: { type: "array", items: { type: "string", enum: ["flags:read", "logs:read"] } } } }, project: { $ref: "#/components/schemas/Named" }, account: { $ref: "#/components/schemas/Named" } } } } },
      Named: { type: "object", properties: { id: { type: "string", format: "uuid" }, key: { type: "string" }, name: { type: "string" } } },
      Environment: { type: "object", properties: { key: { type: "string" }, name: { type: "string" }, description: { type: "string" }, color: { type: "string" }, created_at: { type: "string", format: "date-time" } } },
      Rule: { type: "object", properties: { id: { type: "string" }, attribute: { type: "string" }, operator: { type: "string", enum: ["equals", "not_equals", "contains", "starts_with", "ends_with", "one_of", "not_one_of"] }, values: { type: "array", items: { type: "string" } }, serve: { type: "string", description: "The value served when the rule matches." } } },
      EnvironmentState: { type: "object", properties: { enabled: { type: "boolean" }, percentage: { type: "integer", minimum: 0, maximum: 100 }, rules: { type: "array", items: { $ref: "#/components/schemas/Rule" } } } },
      Flag: { type: "object", properties: { key: { type: "string" }, name: { type: "string" }, description: { type: "string" }, variant: { type: "string", enum: ["boolean", "string", "number", "json"] }, variations: { type: "array", items: { type: "string" } }, enabled: { type: "boolean", description: "The master switch. A flag that is off is off everywhere." }, tags: { type: "array", items: { type: "string" } }, maintainer: { type: "string" }, created_at: { type: "string", format: "date-time" }, updated_at: { type: "string", format: "date-time" }, environments: { type: "object", additionalProperties: { $ref: "#/components/schemas/EnvironmentState" }, description: "State per environment, keyed by the environment's key." } } },
      Evaluation: { type: "object", properties: { key: { type: "string" }, environment: { type: "string" }, value: { description: "The value this user gets, in the flag's own type." }, variation: { type: "string", description: "The same value as text." }, reason: { type: "string", enum: ["flag_off", "environment_off", "rule", "rollout_in", "rollout_out"] }, rule_id: { type: "string" }, bucket: { type: "integer", minimum: 0, maximum: 99 } } },
      LogEvent: { type: "object", properties: { id: { type: "string" }, at: { type: "string", format: "date-time" }, actor: { type: "string" }, action: { type: "string", examples: ["flag.updated"] }, target: { type: "object", properties: { type: { type: "string" }, id: { type: "string" } } }, flag_key: { type: ["string", "null"] }, details: { type: "object", additionalProperties: true } } },
    },
  },
} as const;
