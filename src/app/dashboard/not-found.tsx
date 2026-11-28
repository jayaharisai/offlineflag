import Link from "next/link";
import { ErrorPanel } from "@/features/errors/ErrorPanel";
import styles from "@/features/errors/ErrorPanel.module.css";

/** A missing dashboard page (for example a flag from another project) keeps the dashboard's own message. */
export default function DashboardNotFound() {
  return (
    <ErrorPanel
      action={
        <Link className={styles.link} href="/dashboard/flags">
          Go to flags
        </Link>
      }
      title="Page not found"
    >
      The page does not exist, or it belongs to a project that is not selected.
    </ErrorPanel>
  );
}
