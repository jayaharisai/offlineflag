"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { site } from "../../config/site";
import { navigation } from "../../data/navigation";
import { withBasePath } from "../../config/deployment";
import { subscribeScroll } from "../../hooks/useScrollProgress";
import { ArrowRightIcon, CloseIcon, MenuIcon } from "../ui/Icons";
import { SignInLink } from "../ui/SignInLink";
import { MainNavigation } from "./MainNavigation";
import { MegaMenu } from "./MegaMenu";
import { MobileNavigation } from "./MobileNavigation";
import styles from "./Navigation.module.css";

const HOVER_CLOSE_DELAY_MS = 220;

/**
 * The floating header: a logo piece on the left, a centre piece with the links that grows into a
 * menu panel, and a lime button piece on the right. Menus open on hover or click; they close with
 * Escape, a click anywhere else, or by choosing a link. The page behind goes dim while one is open.
 */
export function Header() {
  const [openId, setOpenId] = useState<string | null>(null);
  // The menu that was open last stays in place while the panel closes, so it does not vanish mid-animation.
  const [shownId, setShownId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The width the closed centre piece needs for its links, measured so nothing is ever cut off or wrapped.
  const [collapsedWidth, setCollapsedWidth] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const islandRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A thin line along the centre piece shows how far down the page the visitor is.
  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;
    return subscribeScroll(() => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${room > 0 ? Math.min(1, window.scrollY / room) : 0})`;
    });
  }, []);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => setCollapsedWidth(Math.ceil(list.offsetWidth) + 40);
    measure();
    // Fonts finishing loading can change the widths, so measure again then and whenever it resizes.
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  const open = useCallback((id: string) => {
    window.clearTimeout(closeTimer.current);
    setOpenId(id);
    setShownId(id);
  }, []);

  const closeAll = useCallback(() => {
    setOpenId(null);
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (!openId && !mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const id = openId;
      closeAll();
      if (id) buttonRefs.current.get(id)?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openId, mobileOpen, closeAll]);

  // The page behind the phone menu does not scroll while it is open.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const menu = navigation.find((item) => item.id === shownId)?.menu;

  return (
    <>
      <div aria-hidden="true" className={`${styles.scrim} ${openId ? styles.scrimOpen : ""}`} onClick={closeAll} />
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ""} ${mobileOpen ? styles.headerMenuOpen : ""}`}>
        <div className={styles.bar}>
          <Link aria-label={`${site.name} home`} className={styles.logoBlock} href="/" onClick={closeAll}>
            <Image alt="" aria-hidden="true" className={styles.logoMark} height={30} src={withBasePath("/logo/logo.svg")} width={26} />
            <span className={styles.logoText}>{site.name}</span>
          </Link>

          <div
            className={`${styles.island} ${openId ? styles.islandOpen : ""}`}
            onPointerEnter={() => window.clearTimeout(closeTimer.current)}
            onPointerLeave={(event) => {
              if (event.pointerType !== "mouse") return;
              window.clearTimeout(closeTimer.current);
              closeTimer.current = window.setTimeout(() => setOpenId(null), HOVER_CLOSE_DELAY_MS);
            }}
            ref={islandRef}
            style={collapsedWidth ? ({ "--collapsed": `${collapsedWidth}px` } as CSSProperties) : undefined}
          >
            <MainNavigation
              buttonRefs={buttonRefs}
              items={navigation}
              listRef={listRef}
              onClose={closeAll}
              onHover={open}
              onToggle={(id, byKeyboard) => {
                if (openId === id) {
                  setOpenId(null);
                  return;
                }
                open(id);
                // Someone using the keyboard lands on the first link of the menu they just opened.
                if (byKeyboard) window.setTimeout(() => islandRef.current?.querySelector<HTMLElement>("#mega-panel a")?.focus(), 80);
              }}
              openId={openId}
            />
            <div className={`${styles.panelWrap} ${openId ? styles.panelWrapOpen : ""}`} inert={!openId}>
              <div className={styles.panelClip}>{menu ? <MegaMenu menu={menu} onNavigate={closeAll} panelId="mega-panel" /> : null}</div>
            </div>
            <span aria-hidden="true" className={styles.progress} ref={progressRef} />
          </div>

          <div className={styles.actions}>
            <SignInLink align="end" className={styles.cta} onClick={closeAll}>
              {site.cta.signIn.label}
              <ArrowRightIcon size={22} />
            </SignInLink>
            <button
              aria-controls="mobile-menu"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className={styles.menuToggle}
              onClick={() => setMobileOpen((current) => !current)}
              type="button"
            >
              {mobileOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
            </button>
          </div>
        </div>
      </header>
      {/* The header takes no space of its own, so the page starts right under the announcement. */}
      <div aria-hidden="true" style={{ height: "4.25rem" }} />
      {mobileOpen ? <MobileNavigation items={navigation} onNavigate={closeAll} /> : null}
    </>
  );
}
