"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/audit";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import {
  clearTempAdminSession,
  createTempAdminSession,
} from "@/lib/auth/temp-admin-session";
import { validateAuthInput } from "@/lib/security/auth-input-security";
import type { AuthFormState } from "@/features/auth/auth-form-state";

/** Constant-time string comparison (digests have equal length). */
function safeEqual(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export async function validateSigninForm(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  // Too many attempts from one address (or against one email) are refused before any password is
  // compared. The address comes from the proxy's header, so run the app behind a proxy that sets it.
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const byAddress = await rateLimit("signIn", address);
  const byEmail = await rateLimit("signInEmail", String(formData.get("email") ?? "").trim().toLowerCase());
  if (!byAddress.allowed || !byEmail.allowed) {
    const wait = Math.max(byAddress.retryAfterSeconds, byEmail.retryAfterSeconds);
    logger.warn("sign-in rate limit reached", { address });
    await recordAudit({ actor: "anonymous", action: "auth.rate_limited", details: { address } });
    return {
      errors: {},
      message: `Too many sign-in attempts. Try again in ${Math.ceil(wait / 60)} minute(s).`,
    };
  }

  const adminEmail = process.env.OFFLINEFLAG_TEMP_ADMIN_EMAIL;
  const adminPassword = process.env.OFFLINEFLAG_TEMP_ADMIN_PASSWORD;
  const submittedEmail = formData.get("email");
  const normalizedEmail =
    typeof submittedEmail === "string" ? submittedEmail.trim() : null;
  const submittedPassword = formData.get("password");
  const result = validateAuthInput(formData, "signin", {
    allowSigninIdentifier: adminEmail,
  });

  if (!result.valid) {
    return { errors: result.errors, message: "Check the fields marked below." };
  }

  if (!adminEmail || !adminPassword) {
    return {
      errors: {},
      message:
        "Admin sign-in is not configured. Copy .env.example to .env.local, fill in the values and restart the server.",
    };
  }

  const emailMatches = safeEqual(normalizedEmail ?? "", adminEmail);
  const passwordMatches = safeEqual(
    typeof submittedPassword === "string" ? submittedPassword : "",
    adminPassword,
  );
  if (!emailMatches || !passwordMatches) {
    await recordAudit({ actor: normalizedEmail ?? "unknown", action: "auth.sign_in_failed", details: { address } });
    return { errors: {}, message: "Invalid email or password." };
  }

  const rememberMe = formData.get("rememberMe") === "on";
  const sessionCreated = await createTempAdminSession(rememberMe);
  if (!sessionCreated) {
    logger.error("sign-in is not configured: OFFLINEFLAG_TEMP_ADMIN_SESSION_SECRET is missing or shorter than 32 characters");
    return {
      errors: {},
      message: "Sign-in is not configured correctly. Ask the administrator to check the server settings.",
    };
  }

  await recordAudit({ actor: adminEmail, action: "auth.signed_in", details: { address, rememberMe } });
  redirect("/dashboard");
}

export async function logOutTempAdmin() {
  await recordAudit({ action: "auth.signed_out" });
  await clearTempAdminSession();
  redirect("/signin");
}
