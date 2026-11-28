import { hasControlCharacters } from "./text-rules";

export type ProfileInput = { username: string; organizationName: string };

export type ProfileInputValidation =
  | { valid: true; value: ProfileInput }
  | { valid: false; message: string };

export const USERNAME_MAX_LENGTH = 100;
export const ORGANIZATION_MAX_LENGTH = 160;

/** Server-side validation of the profile fields. Both may be empty; values from the client are untrusted. */
export function validateProfileInput(username: unknown, organizationName: unknown): ProfileInputValidation {
  if (typeof username !== "string" || typeof organizationName !== "string") {
    return { valid: false, message: "Enter a username and organization name." };
  }
  const cleanUsername = username.trim();
  const cleanOrganization = organizationName.trim();

  if (cleanUsername.length > USERNAME_MAX_LENGTH || hasControlCharacters(cleanUsername)) {
    return {
      valid: false,
      message: `Username must be ${USERNAME_MAX_LENGTH} characters or fewer, without control characters.`,
    };
  }
  if (cleanOrganization.length > ORGANIZATION_MAX_LENGTH || hasControlCharacters(cleanOrganization)) {
    return {
      valid: false,
      message: `Organization name must be ${ORGANIZATION_MAX_LENGTH} characters or fewer, without control characters.`,
    };
  }
  return { valid: true, value: { username: cleanUsername, organizationName: cleanOrganization } };
}
