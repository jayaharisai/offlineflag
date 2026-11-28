import Link from "next/link";
import { Container } from "../layout/Layout";
import styles from "./Navigation.module.css";

/** "Home / Platform / Feature flags": shows where the visitor is. The last item is the current page. */
export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <Container className={styles.crumbs}>
      <nav aria-label="Breadcrumb">
        <ol className={styles.crumbList}>
          <li>
            <Link href="/">Home</Link>
          </li>
          {items.map((item) => (
            <li aria-current={item.href ? undefined : "page"} key={item.label}>
              {item.href ? <Link href={item.href}>{item.label}</Link> : item.label}
            </li>
          ))}
        </ol>
      </nav>
    </Container>
  );
}
