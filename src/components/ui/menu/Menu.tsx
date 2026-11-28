"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { getDashboardTransitionType } from "@/features/dashboard/navigation-transition";
import { Typography } from "../typography";
import styles from "./Menu.module.css";

export type MenuItem = {
  children?: MenuItem[];
  href?: string;
  icon: string;
  id: string;
  label: string;
};

export type MenuProps = {
  defaultActiveItemId?: string;
  defaultExpandedItemIds?: string[];
  activeItemId?: string;
  items: MenuItem[];
  label?: string;
  /** Called with the expanded item ids after the user expands or collapses a group. */
  onExpandedChange?: (expandedItemIds: string[]) => void;
  onSelect?: (item: MenuItem) => void;
  width?: CSSProperties["width"];
};

type MenuBranchProps = {
  activeItemId?: string;
  expandedItemIds: Set<string>;
  item: MenuItem;
  onSelectItem: (item: MenuItem) => void;
  showIcon: boolean;
  toggleExpanded: (itemId: string) => void;
};

export function Menu({
  activeItemId: controlledActiveItemId,
  defaultActiveItemId,
  defaultExpandedItemIds = [],
  items,
  label = "Menu",
  onExpandedChange,
  onSelect,
  width = "100%",
}: MenuProps) {
  const [internalActiveItemId, setInternalActiveItemId] =
    useState(defaultActiveItemId);
  const activeItemId = controlledActiveItemId ?? internalActiveItemId;
  const [expandedItemIds, setExpandedItemIds] = useState(
    () => new Set(defaultExpandedItemIds),
  );

  function toggleExpanded(itemId: string) {
    const next = new Set(expandedItemIds);
    if (next.has(itemId)) next.delete(itemId);
    else next.add(itemId);
    setExpandedItemIds(next);
    onExpandedChange?.([...next]);
  }

  function onSelectItem(item: MenuItem) {
    setInternalActiveItemId(item.id);
    onSelect?.(item);
  }

  return (
    <nav aria-label={label} className={styles.menu} style={{ width }}>
      <Typography as="div" variant="label">
        {label}
      </Typography>
      <ul className={styles.items}>
        {items.map((item) => (
          <MenuBranch
            activeItemId={activeItemId}
            expandedItemIds={expandedItemIds}
            item={item}
            key={item.id}
            onSelectItem={onSelectItem}
            showIcon
            toggleExpanded={toggleExpanded}
          />
        ))}
      </ul>
    </nav>
  );
}

function MenuBranch({
  activeItemId,
  expandedItemIds,
  item,
  onSelectItem,
  showIcon,
  toggleExpanded,
}: MenuBranchProps) {
  const hasChildren = Boolean(item.children?.length);
  const isExpanded = expandedItemIds.has(item.id);
  const isActive = activeItemId === item.id;
  const childrenId = `${item.id}-submenu`;
  const itemContent = (
    <>
      {showIcon && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          aria-hidden="true"
          className={styles.icon}
          src={item.icon}
        />
      )}
      <Typography
        as="span"
        className={styles.itemText}
        variant={hasChildren ? "label" : "text"}
      >
        {item.label}
      </Typography>
      {hasChildren && (
        <span
          aria-hidden="true"
          className={`${styles.chevron} ${isExpanded ? styles.chevronExpanded : ""}`}
        />
      )}
    </>
  );

  return (
    <li className={styles.item}>
      {hasChildren ? (
        <button
          aria-controls={childrenId}
          aria-expanded={isExpanded}
          className={`${styles.itemButton} ${isActive ? styles.active : ""}`}
          onClick={() => toggleExpanded(item.id)}
          type="button"
        >
          {itemContent}
        </button>
      ) : item.href ? (
        <Link
          aria-current={isActive ? "page" : undefined}
          className={`${styles.itemButton} ${isActive ? styles.active : ""}`}
          href={item.href}
          onClick={() => onSelectItem(item)}
          transitionTypes={[getDashboardTransitionType(activeItemId, item.id)]}
        >
          {itemContent}
        </Link>
      ) : (
        <button
          aria-current={isActive ? "page" : undefined}
          className={`${styles.itemButton} ${isActive ? styles.active : ""}`}
          onClick={() => onSelectItem(item)}
          type="button"
        >
          {itemContent}
        </button>
      )}

      {hasChildren && isExpanded && (
        <ul className={styles.submenu} id={childrenId}>
          {item.children?.map((child) => (
            <MenuBranch
              activeItemId={activeItemId}
              expandedItemIds={expandedItemIds}
              item={child}
              key={child.id}
              onSelectItem={onSelectItem}
              showIcon={false}
              toggleExpanded={toggleExpanded}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
