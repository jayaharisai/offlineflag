"use client";

import { useActionState, type ReactNode } from "react";
import { validateSigninForm } from "@/app/actions/auth";
import { useToast } from "@/components/ui/toast";
import { Typography } from "@/components/ui/typography";
import { initialAuthFormState, type AuthFormState } from "./auth-form-state";
import styles from "./SecureAuthForm.module.css";

export type SecureAuthFormProps = {
  children: ReactNode;
  className?: string;
};

export function SecureAuthForm({
  children,
  className,
}: SecureAuthFormProps) {
  const { showToast } = useToast();
  const [, formAction, isPending] = useActionState(
    async (previous: AuthFormState, formData: FormData) => {
      const result = await validateSigninForm(previous, formData);
      // Field errors are specific; fall back to the general message.
      const [firstFieldError] = Object.values(result.errors);
      const message = firstFieldError ?? result.message;
      if (message) showToast(message);
      return result;
    },
    initialAuthFormState,
  );

  return (
    <form action={formAction} className={className}>
      {children}
      {isPending && (
        <Typography
          aria-live="polite"
          as="p"
          className={styles.status}
          variant="description2"
        >
          Checking your details…
        </Typography>
      )}
    </form>
  );
}
