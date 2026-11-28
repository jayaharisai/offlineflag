import { deleteByIdAndName, isUniqueViolation, query } from "@/lib/db/postgres";
import type { AccountRow } from "@/features/settings/accounts-data";

type AccountRecord = { id: string; key: string; name: string; tags: string[]; projects?: number; flags?: number };

const toRow = ({ projects = 0, flags = 0, ...record }: AccountRecord): AccountRow => ({
  ...record,
  projects,
  flags,
});

export async function listAccounts(): Promise<AccountRow[]> {
  const rows = await query<AccountRecord>(
    `select a.id, a.key, a.name, a.tags,
            (select count(*)::int from projects p where p.account_id = a.id) as projects,
            (select count(*)::int from flags f join projects p on p.id = f.project_id
              where p.account_id = a.id) as flags
       from accounts a order by a.created_at desc limit 500`,
  );
  return rows.map(toRow);
}

/** Returns the new account, or null when the key is already taken. */
export async function insertAccount(input: {
  key: string;
  name: string;
  tags: string[];
}): Promise<AccountRow | null> {
  try {
    const [row] = await query<AccountRecord>(
      "insert into accounts (key, name, tags) values ($1, $2, $3) returning id, key, name, tags",
      [input.key, input.name, input.tags],
    );
    return toRow(row);
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
}

/** The key never changes. Returns null when the account does not exist. */
export async function updateAccountById(
  id: string,
  input: { name: string; tags: string[] },
): Promise<AccountRow | null> {
  const [row] = await query<AccountRecord>(
    "update accounts set name = $2, tags = $3 where id = $1 returning id, key, name, tags",
    [id, input.name, input.tags],
  );
  return row ? toRow(row) : null;
}

/** Deletes an account only when its name was typed exactly and it has no projects left. */
export const deleteAccountById = (id: string, confirmName: string) =>
  deleteByIdAndName(
    "accounts",
    id,
    confirmName,
    "exists (select 1 from projects p where p.account_id = t.id)",
  );
