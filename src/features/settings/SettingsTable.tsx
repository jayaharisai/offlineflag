"use client";

import { useState, type ReactNode } from "react";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { OutlineButton } from "@/components/ui/outline-button";
import { Pagination } from "@/components/ui/pagination";
import { SearchBar } from "@/components/ui/search-bar";
import { Tag } from "@/components/ui/tag";
import { Typography, typographyClasses } from "@/components/ui/typography";
import styles from "./SettingsTable.module.css";

export function TagsCell({ tags }: { tags: string[] }) {
  if (!tags.length) {
    return <Typography as="span" variant="description">No tags</Typography>;
  }
  return (
    <span className={styles.tags}>
      {tags.map((tag) => (
        <Tag key={tag}>{tag}</Tag>
      ))}
    </span>
  );
}

export function NameButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button className={styles.nameButton} onClick={onClick} type="button">
      <Typography as="span" variant="text">{children}</Typography>
    </button>
  );
}

export function ActionButton({
  children,
  label,
  onClick,
}: {
  children: string;
  /** Accessible name that says which row the action is for. */
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className={`${styles.actionButton} ${typographyClasses.description3}`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

const SETTINGS_PAGE_SIZE = 25;

export type SettingsTableProps<Row> = {
  ariaLabel: string;
  /** Right-aligned toolbar action, usually a Secondary Button. */
  action: ReactNode;
  columns: DataTableColumn<Row>[];
  emptyMessage: string;
  getRowKey: (row: Row) => string | number;
  /** Text matched by the search field. */
  getSearchText: (row: Row) => string;
  rows: Row[];
  searchLabel: string;
  /**
   * Adds a checkbox beside each first-column value, named by this label. While any row is
   * selected a Delete button appears left of `action`.
   */
  getSelectLabel?: (row: Row) => string;
  /** Called with the selected rows when Delete is pressed. Nothing is deleted without it. */
  onDeleteSelected?: (rows: Row[]) => void;
};

export function SettingsTable<Row>({
  ariaLabel,
  action,
  columns,
  emptyMessage,
  getRowKey,
  getSearchText,
  rows,
  searchLabel,
  getSelectLabel,
  onDeleteSelected,
}: SettingsTableProps<Row>) {
  const [query, setQuery] = useState("");
  const [requestedPage, setRequestedPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<ReadonlySet<string | number>>(new Set());

  const toggleRow = (row: Row, checked: boolean) => {
    const next = new Set(selectedKeys);
    if (checked) next.add(getRowKey(row));
    else next.delete(getRowKey(row));
    setSelectedKeys(next);
  };

  const tableColumns = getSelectLabel
    ? columns.map((column, index) =>
        index === 0
          ? {
              ...column,
              value: (row: Row) => (
                <span className={styles.selectCell}>
                  <input
                    aria-label={getSelectLabel(row)}
                    checked={selectedKeys.has(getRowKey(row))}
                    className={styles.checkbox}
                    onChange={(event) => toggleRow(row, event.currentTarget.checked)}
                    type="checkbox"
                  />
                  {column.value(row)}
                </span>
              ),
            }
          : column,
      )
    : columns;
  const normalizedQuery = query.trim().toLowerCase();
  const matchingRows = normalizedQuery
    ? rows.filter((row) => getSearchText(row).toLowerCase().includes(normalizedQuery))
    : rows;
  // Long lists are shown a page at a time; a page that no longer exists falls back to the last one.
  const page = Math.min(requestedPage, Math.max(1, Math.ceil(matchingRows.length / SETTINGS_PAGE_SIZE)));
  const visibleRows = matchingRows.slice((page - 1) * SETTINGS_PAGE_SIZE, page * SETTINGS_PAGE_SIZE);
  // Only rows on screen count as selected, so Delete never acts on a row the user cannot see.
  const selectedRows = visibleRows.filter((row) => selectedKeys.has(getRowKey(row)));

  return (
    <div className={styles.box}>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <SearchBar
            aria-label={searchLabel}
            onChange={(event) => {
              setQuery(event.target.value);
              setRequestedPage(1);
            }}
            placeholder={searchLabel}
            value={query}
            width="100%"
          />
        </div>
        <div className={styles.actions}>
          {selectedRows.length > 0 && (
            <OutlineButton onClick={() => onDeleteSelected?.(selectedRows)}>
              Delete
            </OutlineButton>
          )}
          {action}
        </div>
      </div>
      <DataTable
        ariaLabel={ariaLabel}
        className={styles.table}
        columns={tableColumns}
        emptyMessage={emptyMessage}
        getRowKey={getRowKey}
        rows={visibleRows}
      />
      <Pagination
        itemLabel={ariaLabel.toLowerCase()}
        onPageChange={setRequestedPage}
        page={page}
        pageSize={SETTINGS_PAGE_SIZE}
        total={matchingRows.length}
      />
    </div>
  );
}
