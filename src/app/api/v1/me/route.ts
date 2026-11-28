import { envelope, endpoint } from "@/lib/api/handler";

export const dynamic = "force-dynamic";

/** `GET /api/v1/me`: checks the token and says which account and project it belongs to. */
export const GET = endpoint(null, async ({ auth }) => ({
  body: envelope({
    key: { id: auth.id, name: auth.name, scopes: auth.scopes },
    project: auth.project,
    account: auth.account,
  }),
}));
