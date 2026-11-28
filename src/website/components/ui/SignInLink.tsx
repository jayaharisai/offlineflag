"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import { isStaticSite, selfHostHint } from "../../config/deployment";
import { site } from "../../config/site";
import styles from "./SignInLink.module.css";

type SignInLinkProps = {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  /** Which edge of the button the tooltip lines up with. */
  align?: "start" | "center" | "end";
  /** Fills its container (for a card). */
  block?: boolean;
  /** A text link: the disabled button gets no button background or padding of its own. */
  plain?: boolean;
};

/**
 * Every Sign in link on the website. On a self-hosted copy it goes to /signin. On the static copy
 * (GitHub Pages) there is no server to sign in to, so it is a disabled button whose tooltip explains
 * how to run Offlineflag yourself. The hint shows on hover, keyboard focus and tap.
 */
export function SignInLink({ children, className, onClick, align = "center", block = false, plain = false }: SignInLinkProps) {
  const hintId = useId();
  if (!isStaticSite) {
    return (
      <Link className={className} href={site.cta.signIn.href} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <span className={[styles.wrap, block && styles.block].filter(Boolean).join(" ")}>
      <button
        aria-describedby={hintId}
        aria-disabled="true"
        className={[className, styles.off, plain && styles.plain].filter(Boolean).join(" ")}
        type="button"
      >
        {children}
      </button>
      <span className={`${styles.tip} ${styles[align]}`} id={hintId} role="tooltip">
        {selfHostHint}
      </span>
    </span>
  );
}
