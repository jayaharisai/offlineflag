import type { CSSProperties, ReactNode, Ref } from "react";
import { Typography } from "../typography";
import styles from "./DataTable.module.css";

export type DataTableColumn<Row> = {
  accessibleHeading?: string;
  className?: string;
  headerAction?: ReactNode;
  headingContent?: ReactNode;
  id: string;
  heading: string;
  value: (row: Row) => ReactNode;
  width?: CSSProperties["width"];
};

export type DataTableProps<Row> = {
  ariaLabel: string;
  className?: string;
  columns: DataTableColumn<Row>[];
  /** Shown in place of the rows when there are none. */
  emptyMessage?: string;
  getRowKey: (row: Row) => string | number;
  wrapperRef?: Ref<HTMLDivElement>;
  rows: Row[];
};

export function DataTable<Row>({
  ariaLabel,
  className,
  columns,
  emptyMessage,
  getRowKey,
  wrapperRef,
  rows,
}: DataTableProps<Row>) {
  const wrapperClassName = [styles.tableWrapper, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClassName} ref={wrapperRef}>
      <table aria-label={ariaLabel} className={styles.table}>
        <thead className={styles.header}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                aria-label={column.accessibleHeading ?? column.heading}
                className={column.className}
                data-column={column.id}
                scope="col"
                style={{ width: column.width }}
              >
                <div className={styles.headerContent}>
                  {column.headingContent ?? (column.heading && (
                    <Typography as="span" variant="description">
                      {column.heading}
                    </Typography>
                  ))}
                  {column.headerAction}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && emptyMessage ? (
            <tr>
              <td className={styles.emptyCell} colSpan={columns.length}>
                <Typography as="span" variant="description">{emptyMessage}</Typography>
              </td>
            </tr>
          ) : null}
          {rows.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((column) => (
                <td className={column.className} data-column={column.id} key={column.id}>
                  {column.value(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
