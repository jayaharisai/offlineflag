import { openApiSpec } from "@/lib/api/openapi";

/** The machine-readable description of the API. Public: it contains no customer data. */
export function GET() {
  return Response.json(openApiSpec, { headers: { "Cache-Control": "public, max-age=300" } });
}
