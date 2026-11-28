export type CurrentUser = {
  name: string;
  email: string;
  role: string;
};

/**
 * The signed-in user. Until real accounts exist this is the temporary super admin
 * from `.env.local`; call it only after the session has been checked.
 */
export function getCurrentUser(): CurrentUser {
  const email = process.env.OFFLINEFLAG_TEMP_ADMIN_EMAIL ?? "";
  return { name: email, email, role: "Super admin" };
}
