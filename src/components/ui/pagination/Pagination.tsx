import { OutlineButton } from "../outline-button";
import { Typography } from "../typography";
import styles from "./Pagination.module.css";

export type PaginationProps = {
  /** The current page, starting at 1. */
  page: number;
  pageSize: number;
  /** How many items there are in all, across every page. */
  total: number;
  onPageChange: (page: number) => void;
  /** What the items are, for the summary and screen readers, for example "flags". */
  itemLabel?: string;
};

/** "Showing 26–50 of 140 flags" with Previous and Next buttons. Hidden when everything fits on one page. */
export function Pagination({ page, pageSize, total, onPageChange, itemLabel = "items" }: PaginationProps) {
  if (total <= pageSize) return null;

  const pageCount = Math.ceil(total / pageSize);
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <nav aria-label={`${itemLabel} pages`} className={styles.pagination}>
      <Typography aria-live="polite" as="p" className={styles.summary} variant="description">
        Showing {first}–{last} of {total} {itemLabel}
      </Typography>
      <div className={styles.buttons}>
        <OutlineButton aria-label={`Previous page of ${itemLabel}`} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </OutlineButton>
        <OutlineButton aria-label={`Next page of ${itemLabel}`} disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          Next
        </OutlineButton>
      </div>
    </nav>
  );
}
