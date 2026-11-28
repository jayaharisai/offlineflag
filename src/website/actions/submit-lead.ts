"use server";

import { headers } from "next/headers";
import { failure } from "@/lib/actions/action-result";
import type { FormActionState } from "@/lib/actions/form-state";
import { isUniqueViolation, query } from "@/lib/db/postgres";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { hasControlCharacters, readText } from "@/lib/security/text-rules";

const kinds = ["contact", "demo", "newsletter"] as const;
type LeadKind = (typeof kinds)[number];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

const thanks: Record<LeadKind, string> = {
  contact: "Thanks for your message. We will reply to the email you gave.",
  demo: "Thanks. We will be in touch to arrange your demo.",
  newsletter: "You are subscribed. Thank you.",
};

/**
 * Saves a message from a public website form (contact, demo request or newsletter). Anyone on the
 * internet can call this, so it is validated here, limited per address, and has a hidden trap field
 * that people never fill in but simple bots do.
 */
export async function submitLead(_previous: FormActionState, formData: FormData): Promise<FormActionState> {
  const kind = readText(formData, "kind") as LeadKind;
  if (!kinds.includes(kind)) return failure("Something went wrong. Please reload the page and try again.");

  // The trap field: a real visitor leaves it empty. Pretend it worked so the bot learns nothing.
  if (readText(formData, "website") !== "") return { errors: {}, message: thanks[kind], savedId: "ok" };

  const name = readText(formData, "name").trim();
  const email = readText(formData, "email").trim();
  const company = readText(formData, "company").trim();
  const message = readText(formData, "message").trim();

  const errors: Record<string, string> = {};
  if (!emailPattern.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (kind !== "newsletter" && (!name || name.length > 100 || hasControlCharacters(name))) {
    errors.name = "Enter your name (up to 100 characters).";
  }
  if (company.length > 100 || hasControlCharacters(company)) errors.company = "Company name must be 100 characters or fewer.";
  if (kind === "contact" && (message.length < 5 || message.length > 2000 || hasControlCharacters(message, { allowNewlines: true }))) {
    errors.message = "Write a message of 5 to 2000 characters.";
  }
  if (kind === "demo" && (message.length > 2000 || hasControlCharacters(message, { allowNewlines: true }))) {
    errors.message = "Keep your note to 2000 characters or fewer.";
  }
  if (Object.keys(errors).length > 0) return failure("Please check the highlighted fields.", errors);

  const address = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = await rateLimit("lead", address);
  if (!limit.allowed) return failure("You have sent several messages recently. Please try again later.");

  try {
    await query(
      "insert into website_leads (kind, name, email, company, message) values ($1, $2, $3, $4, $5)",
      [kind, name, email, company, message],
    );
  } catch (error) {
    // Signing up for the newsletter twice is not an error for the visitor.
    if (!isUniqueViolation(error)) {
      logger.error("could not save a website message", error, { kind });
      return failure("We could not send that right now. Please try again in a moment.");
    }
  }
  return { errors: {}, message: thanks[kind], savedId: "ok" };
}
