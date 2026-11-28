/**
 * Structured server logging: one JSON object per line, easy to search in any log service.
 * Never pass secrets in `fields`; values under secret-looking names are replaced anyway.
 */
type Level = "debug" | "info" | "warn" | "error";

const order: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const configured = (process.env.LOG_LEVEL ?? "info") as Level;
const threshold = order[configured] ?? order.info;

const secretName = /pass(word)?|secret|token|authorization|cookie|api[-_]?key|access[-_]?key|hash/iu;

function redact(fields: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields).map(([name, value]) => [name, secretName.test(name) ? "[redacted]" : value]),
  );
}

function describeError(error: unknown) {
  if (error instanceof Error) {
    const code = "code" in error ? String(error.code) : undefined;
    // Stack traces help debugging but are long, so they are only kept outside production.
    return {
      name: error.name,
      message: error.message,
      code,
      stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
    };
  }
  return { message: String(error) };
}

function write(level: Level, message: string, fields: Record<string, unknown> = {}, error?: unknown) {
  if (order[level] < threshold) return;
  const line = JSON.stringify({
    level,
    time: new Date().toISOString(),
    message,
    ...redact(fields),
    ...(error === undefined ? {} : { error: describeError(error) }),
  });
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
}

export const logger = {
  debug: (message: string, fields?: Record<string, unknown>) => write("debug", message, fields),
  info: (message: string, fields?: Record<string, unknown>) => write("info", message, fields),
  warn: (message: string, fields?: Record<string, unknown>) => write("warn", message, fields),
  error: (message: string, error?: unknown, fields?: Record<string, unknown>) =>
    write("error", message, fields, error),
};
