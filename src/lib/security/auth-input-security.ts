import { hasControlCharacters } from "./text-rules";
export type AuthFormMode = "signin" | "signup";

export type AuthInputValidation = {
  errors: Record<string, string>;
  valid: boolean;
};

export type AuthInputValidationOptions = {
  allowSigninIdentifier?: string;
};

function readText(formData: FormData, field: string): string | null {
  const value = formData.get(field);
  return typeof value === "string" ? value : null;
}


export function validateAuthInput(
  formData: FormData,
  mode: AuthFormMode,
  options: AuthInputValidationOptions = {},
): AuthInputValidation {
  const errors: Record<string, string> = {};
  const email = readText(formData, "email")?.trim();
  const password = readText(formData, "password");

  if (!email) {
    errors.email = "Enter your email address.";
  } else if (
    email.length > 254 ||
    (email !== options.allowSigninIdentifier &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email))
  ) {
    errors.email = "Enter a valid email address.";
  }

  if (password === null || password.length === 0) {
    errors.password = "Enter your password.";
  } else if (password.length > 128) {
    errors.password = "Password must be 128 characters or fewer.";
  }

  if (mode === "signup") {
    const name = readText(formData, "name")?.trim();
    const organization = readText(formData, "organization")?.trim();

    if (!name) {
      errors.name = "Enter your full name.";
    } else if (name.length > 120 || hasControlCharacters(name)) {
      errors.name = "Use a name under 120 characters without control characters.";
    }

    if (!organization) {
      errors.organization = "Enter your organization name.";
    } else if (
      organization.length > 160 ||
      hasControlCharacters(organization)
    ) {
      errors.organization =
        "Use an organization name under 160 characters without control characters.";
    }
  }

  return { errors, valid: Object.keys(errors).length === 0 };
}
