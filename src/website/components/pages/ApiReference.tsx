import Link from "next/link";
import { openApiSpec } from "@/lib/api/openapi";
import { quickStartExamples, sampleQueries, samplePathValues, sampleResponses } from "../../data/api-examples";
import { DocCode } from "./DocCode";
import { DocToc } from "./DocToc";
import styles from "./DocParts.module.css";

/** Servers are self-hosted, so the docs use a placeholder address that readers replace with their own. */
export const API_HOST = "https://YOUR-OFFLINEFLAG-HOST";

type Parameter = { name: string; in: string; required?: boolean; description?: string; schema?: { default?: unknown } };
type Operation = {
  operationId: string;
  summary: string;
  description?: string;
  tags: string[];
  parameters?: Parameter[];
  responses: Record<string, { description: string }>;
};

const operations = Object.entries(openApiSpec.paths).map(([path, item]) => ({ path, operation: item.get as unknown as Operation }));
const permissionOf = (operation: Operation) => (operation.tags.includes("Logs") ? "logs:read" : operation.operationId === "getMe" ? "any key" : "flags:read");

function curlFor(path: string, operation: Operation) {
  const filled = path.replace(/\{(\w+)\}/gu, (_, name: string) => samplePathValues[name] ?? name);
  return `curl "${API_HOST}/api/v1${filled}${sampleQueries[operation.operationId] ?? ""}" \\\n  -H "Authorization: Bearer $OFFLINEFLAG_KEY"`;
}

const Code = ({ children }: { children: string }) => <span className={styles.inline}>{children}</span>;

/** The developer API reference. It is built from the OpenAPI description, so it cannot drift from the API. */
export function ApiReference() {
  return (
    <div className={styles.layout}>
      <DocToc
        items={[
          { id: "quick-start", label: "Quick start" },
          { id: "authentication", label: "Authentication" },
          ...operations.map(({ operation }) => ({ id: operation.operationId, label: operation.summary })),
          { id: "errors", label: "Errors" },
          { id: "limits", label: "Limits and caching" },
          { id: "paging", label: "Paging" },
        ]}
      />

      <div className={styles.content}>
        <section className={styles.section} id="quick-start">
          <h2>Quick start</h2>
          <p>
            Create an access key in the dashboard (Settings → Access keys) and keep it on your server. Then ask for the answer you need. The same
            request works from any language that can make an HTTP call. Replace <Code>{API_HOST}</Code> with the address of your Offlineflag.
          </p>
          {quickStartExamples(API_HOST).map((example) => (
            <DocCode code={example.code} key={example.label} label={example.label} />
          ))}
          <p className={styles.note}>
            Browser and mobile apps should never hold the key: have them ask your own server, which calls this API. A machine-readable
            description is available as <a href="/api/v1/openapi.json">OpenAPI (JSON)</a>.
          </p>
        </section>

        <section className={styles.section} id="authentication">
          <h2>Authentication</h2>
          <p>
            Send the key as <Code>Authorization: Bearer ofk_…</Code> on every request. A key belongs to one project, so it can only ever see that
            project and its account; there is nothing to pass to choose one. Every key can read flags. Reading the audit log is a separate
            permission, switched on per key in the dashboard. Call <Code>GET /api/v1/me</Code> to check a key.
          </p>
        </section>

        {operations.map(({ path, operation }) => (
          <article aria-labelledby={`${operation.operationId}-title`} className={styles.endpoint} id={operation.operationId} key={operation.operationId}>
            <div className={styles.signature}>
              <span className={styles.method}>GET</span>
              <span className={styles.path}>/api/v1{path}</span>
              <span className={styles.scope}>needs {permissionOf(operation)}</span>
            </div>
            <h3 id={`${operation.operationId}-title`}>{operation.summary}</h3>
            {operation.description ? <p>{operation.description}</p> : null}
            {operation.parameters?.length ? (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Parameter</th>
                      <th scope="col">In</th>
                      <th scope="col">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {operation.parameters.map((parameter) => (
                      <tr key={`${parameter.in}-${parameter.name}`}>
                        <td>
                          <code>{parameter.name}</code>
                          {parameter.required ? " (required)" : ""}
                        </td>
                        <td>{parameter.in}</td>
                        <td>
                          {parameter.description}
                          {parameter.schema?.default !== undefined ? ` Default ${String(parameter.schema.default)}.` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            <DocCode code={curlFor(path, operation)} label="Request" />
            {sampleResponses[operation.operationId] ? <DocCode code={JSON.stringify(sampleResponses[operation.operationId], null, 2)} label="Response (200)" /> : null}
            <p className={styles.note}>
              Other answers:{" "}
              {Object.entries(operation.responses)
                .filter(([status]) => status !== "200")
                .map(([status, response]) => `${status} ${response.description}`)
                .join(" · ")}
            </p>
          </article>
        ))}

        <section className={styles.section} id="errors">
          <h2>Errors</h2>
          <p>
            Every error has the same shape: <Code>{`{"error": {"code", "message", "request_id"}}`}</Code>. The code is one of{" "}
            <Code>unauthorized</Code> (401), <Code>forbidden</Code> (403), <Code>not_found</Code> (404), <Code>invalid_request</Code> (400),{" "}
            <Code>rate_limited</Code> (429), <Code>overloaded</Code> (503) or <Code>server_error</Code> (500). The request id is also sent as the{" "}
            <Code>X-Request-Id</Code> header; quote it when you ask for help.
          </p>
        </section>

        <section className={styles.section} id="limits">
          <h2>Limits and caching</h2>
          <ul className={styles.list}>
            <li>
              <strong>Rate limits</strong> apply per key. Every answer carries <Code>X-RateLimit-Limit</Code>, <Code>X-RateLimit-Remaining</Code> and{" "}
              <Code>X-RateLimit-Reset</Code>. A 429 or 503 carries <Code>Retry-After</Code> (seconds): wait that long, then retry with a growing delay.
            </li>
            <li>
              <strong>ETag:</strong> flag and environment answers carry an <Code>ETag</Code>. Send it back as <Code>If-None-Match</Code> and you get an
              empty 304 while nothing has changed, which is the cheapest way to poll. A change shows up within about a second.
            </li>
            <li>
              <strong>Timeouts:</strong> use a short timeout (1 to 2 seconds) and choose a safe default in your code for when the call fails, so a flag
              lookup can never block your app.
            </li>
            <li>
              <strong>Versioning:</strong> the version is in the address (<Code>/api/v1</Code>). Within v1 we only add fields and endpoints, so
              ignore fields you do not know.
            </li>
          </ul>
        </section>

        <section className={styles.section} id="paging">
          <h2>Paging</h2>
          <p>
            Lists return <Code>meta.next_cursor</Code>. Pass it as <Code>cursor</Code> to get the next page; it is null on the last page. Treat cursors
            as opaque, and keep the other parameters the same while paging.
          </p>
          <p className={styles.note}>
            Want to see it working? <Link href="/get-started">Get started</Link> and make your first call in a few minutes.
          </p>
        </section>
      </div>
    </div>
  );
}
