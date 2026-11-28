"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { RefObject } from "react";
import type { NavItem } from "../../data/navigation";
import { ChevronDownIcon } from "../ui/Icons";
import styles from "./Navigation.module.css";

/** The row of top-level items inside the centre piece. Items with a menu are buttons; the rest are links. */
export function MainNavigation({
  items,
  openId,
  onToggle,
  onHover,
  onClose,
  buttonRefs,
  listRef,
}: {
  items: NavItem[];
  openId: string | null;
  onToggle: (id: string, byKeyboard: boolean) => void;
  onHover: (id: string) => void;
  onClose: () => void;
  buttonRefs: RefObject<Map<string, HTMLButtonElement>>;
  /** The list of items; the header measures it to size the closed pill. */
  listRef: RefObject<HTMLUListElement | null>;
}) {
  const pathname = usePathname();
  // An item is "current" when the page is inside its section.
  const isCurrent = (item: NavItem) =>
    item.menu
      ? item.menu.groups.some((group) => group.links.some((link) => pathname === link.href.split("#")[0] || pathname.startsWith(`${link.href.split("#")[0]}/`)))
      : pathname === item.href;

  return (
    <nav aria-label="Main" className={styles.nav}>
      <ul className={styles.navList} ref={listRef}>
        {items.map((item) => (
          <li key={item.id} onPointerEnter={(event) => item.menu && event.pointerType === "mouse" && onHover(item.id)}>
            {item.menu ? (
              <button
                aria-controls="mega-panel"
                aria-expanded={openId === item.id}
                className={`${styles.navButton} ${isCurrent(item) && openId === null ? styles.active : ""}`}
                onClick={(event) => onToggle(item.id, event.detail === 0)}
                ref={(element) => {
                  if (element) buttonRefs.current.set(item.id, element);
                }}
                type="button"
              >
                {item.label}
                <span aria-hidden="true" className={styles.chevron}>
                  <ChevronDownIcon size={15} />
                </span>
              </button>
            ) : (
              <Link aria-current={isCurrent(item) ? "page" : undefined} className={`${styles.navLink} ${isCurrent(item) ? styles.active : ""}`} href={item.href} onClick={onClose}>
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
