import Image from "next/image";
import { ForgotPassword } from "@/components/ui/forgot-password";
import { PrimaryButton } from "@/components/ui/primary-button";
import { PrimaryInput } from "@/components/ui/primary-input";
import { RememberMe } from "@/components/ui/remember-me";
import { Typography } from "@/components/ui/typography";
import { AuthPageTransition } from "@/features/auth/AuthPageTransition";
import { AuthShowcase } from "@/features/auth/AuthShowcase";
import { SecureAuthForm } from "@/features/auth/SecureAuthForm";
import styles from "../auth-page.module.css";

export default function SigninPage() {
  return (
    <main className={styles.page}>
      <AuthPageTransition>
      <section className={styles.formPanel} aria-label="Sign in">
        <div className={styles.content}>
          <div className={styles.brand}>
            <Image
              src="/logo/logo.svg"
              alt=""
              width={50}
              height={59}
              priority
            />
          </div>

          <div className={styles.intro}>
            <Typography variant="title">Welcome to Offlineflag</Typography>
            <Typography variant="description">
              Enter your details to login
            </Typography>
          </div>

          <SecureAuthForm className={styles.form}>
            <div className={styles.fields}>
              <PrimaryInput
                autoComplete="username"
                inputMode="email"
                label="Email"
                name="email"
                maxLength={254}
                placeholder="Enter your email"
                required
                type="text"
              />
              <PrimaryInput
                autoComplete="current-password"
                label="Password"
                name="password"
                maxLength={128}
                placeholder="Enter your password"
                required
                type="password"
              />
            </div>

            <div className={styles.options}>
              <RememberMe name="rememberMe" />
              <ForgotPassword href="#forgot-password" />
            </div>

            <PrimaryButton
              className={styles.submit}
              type="submit"
              width="100%"
            >
              Sign in
            </PrimaryButton>
          </SecureAuthForm>
        </div>
      </section>
      </AuthPageTransition>

      <div className={styles.visualPanel}>
        <AuthShowcase />
      </div>
    </main>
  );
}
