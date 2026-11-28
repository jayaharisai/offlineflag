import type { CSSProperties, ElementType, ReactNode } from "react";
import styles from "./Typography.module.css";

export const typographyVariants = [
  "title",
  "hugeText",
  "heading1",
  "logoText",
  "italic",
  "label",
  "dropdownText",
  "buttonText",
  "linkText",
  "placeholder",
  "text",
  "description",
  "description2",
  "description3",
] as const;

export type TypographyVariant = (typeof typographyVariants)[number];

const defaultElements: Record<TypographyVariant, ElementType> = {
  title: "h1",
  hugeText: "p",
  heading1: "h1",
  logoText: "span",
  italic: "em",
  label: "span",
  dropdownText: "span",
  buttonText: "span",
  linkText: "span",
  placeholder: "span",
  text: "p",
  description: "p",
  description2: "p",
  description3: "span",
};

export const typographyClasses: Record<TypographyVariant, string> = {
  title: `${styles.base} ${styles.title}`,
  hugeText: `${styles.base} ${styles.hugeText}`,
  heading1: `${styles.base} ${styles.heading1}`,
  logoText: `${styles.base} ${styles.logoText}`,
  italic: `${styles.base} ${styles.italic}`,
  label: `${styles.base} ${styles.label}`,
  dropdownText: `${styles.base} ${styles.dropdownText}`,
  buttonText: `${styles.base} ${styles.buttonText}`,
  linkText: `${styles.base} ${styles.linkText}`,
  placeholder: `${styles.base} ${styles.placeholder}`,
  text: `${styles.base} ${styles.text}`,
  description: `${styles.base} ${styles.description}`,
  description2: `${styles.base} ${styles.description2}`,
  description3: `${styles.base} ${styles.description3}`,
};

export type TypographyProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  variant?: TypographyVariant;
};

export function Typography({
  as,
  children,
  className,
  style,
  variant = "text",
}: TypographyProps) {
  const Component = as ?? defaultElements[variant];
  const combinedClassName = [typographyClasses[variant], className]
    .filter(Boolean)
    .join(" ");

  return (
    <Component className={combinedClassName} style={style}>
      {children}
    </Component>
  );
}
