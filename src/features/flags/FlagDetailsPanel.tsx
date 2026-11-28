import type { ReactNode } from "react";
import { Typography } from "@/components/ui/typography";
import { useFlagStatus } from "./flag-status";
import type { FlagRow } from "./flags-data";
import styles from "./FlagDetailsPanel.module.css";

function Chip({ children, dotColor }: { children: string; dotColor?: string }) {
  return (
    <span className={styles.chip}>
      {dotColor ? (
        <span aria-hidden="true" className={styles.chipDot} style={{ backgroundColor: dotColor }} />
      ) : null}
      <Typography as="span" variant="text">{children}</Typography>
    </span>
  );
}

export function FlagDetailsPanel({ flag }: { flag: FlagRow }) {
  const variations =
    !flag.variant || flag.variant === "boolean"
      ? ["true", "false"]
      : flag.variations?.length
        ? flag.variations
        : [flag.variant];
  const { enabled: active } = useFlagStatus();
  const fields: { label: string; content: ReactNode }[] = [
    {
      label: "Key",
      content: <Typography as="p" className={styles.value} variant="text">{flag.key}</Typography>,
    },
    {
      label: "Description",
      content: <Typography as="p" className={styles.value} variant="text">{flag.description}</Typography>,
    },
    {
      label: "Created",
      content: (
        <Typography as="p" className={styles.value} variant="text">
          {flag.createdAt.slice(0, 10)} by {flag.createdBy}
        </Typography>
      ),
    },
    {
      label: "Tags",
      content: flag.tags.length ? (
        <span className={styles.chips}>{flag.tags.map((tag) => <Chip key={tag}>{tag}</Chip>)}</span>
      ) : (
        <Typography as="p" className={styles.value} variant="text">No tags</Typography>
      ),
    },
    {
      label: "Status",
      content: <Chip dotColor={active ? "#12B76A" : "#98A2B3"}>{active ? "Active" : "Inactive"}</Chip>,
    },
    {
      label: "Variations",
      content: (
        <span className={styles.chips}>
          {variations.map((variation) => (
            <Chip dotColor={variation === "true" ? "#12B76A" : variation === "false" ? "#98A2B3" : undefined} key={variation}>
              {variation}
            </Chip>
          ))}
        </span>
      ),
    },
  ];

  return (
    <dl className={styles.list}>
      {fields.map((field) => (
        <div className={styles.field} key={field.label}>
          <Typography as="dt" variant="label">{field.label}</Typography>
          <dd className={styles.content}>{field.content}</dd>
        </div>
      ))}
    </dl>
  );
}
