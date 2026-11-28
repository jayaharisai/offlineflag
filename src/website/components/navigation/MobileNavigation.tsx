import Link from "next/link";
import { site } from "../../config/site";
import type { NavItem } from "../../data/navigation";
import { PrimaryButton, SecondaryButton } from "../ui/Buttons";
import { ChevronDownIcon } from "../ui/Icons";
import styles from "./Navigation.module.css";

/** The menu on phones and tablets: each section opens like an accordion, then the main buttons. */
export function MobileNavigation({ items, onNavigate }: { items: NavItem[]; onNavigate: () => void }) {
  return (
    <nav aria-label="Main (mobile)" className={styles.mobile} id="mobile-menu">
      {items.map((item) =>
        item.menu ? (
          <details className={styles.mobileItem} key={item.id}>
            <summary className={styles.mobileSummary}>
              {item.label}
              <ChevronDownIcon size={18} />
            </summary>
            <div className={styles.mobileGroup}>
              {item.menu.groups.map((group) => (
                <div key={group.heading}>
                  <p className={styles.mobileSub}>{group.heading}</p>
                  {group.links.map((link) => (
                    <Link className={styles.mobileSubLink} href={link.href} key={link.href} onClick={onNavigate}>
                      {link.label}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </details>
        ) : (
          <div className={styles.mobileItem} key={item.id}>
            <Link className={styles.mobileLink} href={item.href} onClick={onNavigate}>
              {item.label}
            </Link>
          </div>
        ),
      )}
      <div className={styles.mobileActions}>
        <PrimaryButton href={site.cta.signIn.href}>{site.cta.signIn.label}</PrimaryButton>
        <SecondaryButton href={site.cta.docs.href}>{site.cta.docs.label}</SecondaryButton>
      </div>
    </nav>
  );
}
