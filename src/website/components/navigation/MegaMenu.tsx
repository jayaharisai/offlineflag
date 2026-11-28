import Link from "next/link";
import type { MegaMenu as MegaMenuData } from "../../data/navigation";
import { MenuGlyph } from "./MenuGlyph";
import styles from "./Navigation.module.css";

/**
 * The menu inside the open header piece: groups with a small uppercase heading and links, each
 * with a coloured icon tile. The tile colour follows the group, so groups are easy to tell apart.
 */
export function MegaMenu({ menu, onNavigate, panelId }: { menu: MegaMenuData; onNavigate: () => void; panelId: string }) {
  return (
    <div
      aria-label={menu.heading}
      className={styles.panelInner}
      id={panelId}
      role="region"
      style={{ gridTemplateColumns: `repeat(${menu.groups.length}, minmax(0, 1fr))` }}
    >
      {menu.groups.map((group, groupIndex) => (
        <div key={group.heading}>
          <h2 className={styles.groupHeading}>{group.heading}</h2>
          <ul className={styles.groupList}>
            {group.links.map((link, linkIndex) => (
              <li key={link.href}>
                <Link className={styles.menuLink} href={link.href} onClick={onNavigate}>
                  <span aria-hidden="true" className={`${styles.tile} ${styles[`tile${groupIndex % 3}` as "tile0"]}`}>
                    <MenuGlyph index={linkIndex + groupIndex} />
                  </span>
                  <span className={styles.menuLinkLabel}>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
