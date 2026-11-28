import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { site } from "../../config/site";
import { ArrowRightIcon } from "./Icons";
import { SignInLink } from "./SignInLink";
import styles from "./Buttons.module.css";

type Variant = "primary" | "secondary" | "text";

type ButtonProps = {
  children: ReactNode;
  /** Makes it a link. Without it, it is a button. */
  href?: string;
  variant?: Variant;
  /** Adds a small arrow that slides on hover. */
  arrow?: boolean;
  size?: "default" | "small";
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;

function Button({ children, href, variant = "primary", arrow = false, size = "default", className, ...buttonProps }: ButtonProps) {
  const classes = [styles.button, styles[variant], size === "small" && styles.small, className].filter(Boolean).join(" ");
  const content = (
    <>
      {children}
      {arrow ? (
        <span className={styles.arrow}>
          <ArrowRightIcon size={18} />
        </span>
      ) : null}
    </>
  );
  // Sign in goes through SignInLink, which is switched off on the static (GitHub Pages) site.
  if (href === site.cta.signIn.href) return <SignInLink className={classes}>{content}</SignInLink>;
  return href ? (
    <Link className={classes} href={href}>
      {content}
    </Link>
  ) : (
    <button className={classes} type="button" {...buttonProps}>
      {content}
    </button>
  );
}

export const PrimaryButton = (props: Omit<ButtonProps, "variant">) => <Button {...props} variant="primary" />;
export const SecondaryButton = (props: Omit<ButtonProps, "variant">) => <Button {...props} variant="secondary" />;
export const TextButton = (props: Omit<ButtonProps, "variant" | "size">) => <Button {...props} arrow={props.arrow ?? true} variant="text" />;

/** A round button with just an icon; `label` is its accessible name. */
export function IconButton({
  children,
  label,
  ...buttonProps
}: { children: ReactNode; label: string } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label">) {
  return (
    <button aria-label={label} className={styles.iconButton} type="button" {...buttonProps}>
      {children}
    </button>
  );
}

/** A round arrow button for carousels. */
export function ArrowButton({ direction, label, ...buttonProps }: { direction: "left" | "right"; label: string } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label">) {
  return (
    <IconButton label={label} {...buttonProps}>
      <span style={{ display: "inline-flex", transform: direction === "left" ? "rotate(180deg)" : undefined }}>
        <ArrowRightIcon size={18} />
      </span>
    </IconButton>
  );
}
