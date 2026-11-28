import Image from "next/image";
import type { ComponentPropsWithoutRef, CSSProperties } from "react";
import { typographyClasses } from "../typography";
import styles from "./SearchBar.module.css";

export type SearchBarProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "type" | "width"
> & {
  width?: CSSProperties["width"];
};

export function SearchBar({
  className,
  placeholder = "Search",
  style,
  width = 487,
  ...inputProps
}: SearchBarProps) {
  const inputClassName = [
    styles.input,
    typographyClasses.placeholder,
    typographyClasses.text,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.searchBar} style={{ ...style, width }}>
      <Image
        src="/icons/search.svg"
        alt=""
        aria-hidden="true"
        width={21}
        height={21}
        className={styles.icon}
      />
      <input
        {...inputProps}
        aria-label={inputProps["aria-label"] ?? "Search"}
        className={inputClassName}
        placeholder={placeholder}
        type="search"
      />
    </div>
  );
}
