"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import styles from "./DocParts.module.css";

/** Starts fast and glides to a stop (progress 0 to 1 in, fraction of the trip out). */
const glide = (t: number) => 1 - Math.pow(1 - t, 4);

/** How far (in pixels) the page may stretch past the target before settling back: a small, fixed give, whatever the distance. */
const giveFor = (distance: number) => Math.min(14, Math.abs(distance) * 0.03);

/** A single soft hump over the last quarter of the trip: the page leans past the target a little and eases back. */
const settle = (t: number) => (t > 0.75 ? Math.sin(((t - 0.75) / 0.25) * Math.PI) : 0);

/** Distance from the top of the page to leave above a section, so the floating header does not cover it. */
const TOP_GAP = 96;

/** The sticky "On this page" list. It stays in view while reading and highlights the section on screen. */
export function DocToc({ items }: { items: { id: string; label: string }[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const frame = useRef(0);

  // A scroll the reader starts (wheel, touch, keys) takes over from any animation in progress.
  useEffect(() => {
    const stop = () => cancelAnimationFrame(frame.current);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const goTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    history.replaceState(null, "", `#${id}`);
    setActiveId(id);

    const from = window.scrollY;
    const to = Math.max(0, target.getBoundingClientRect().top + from - TOP_GAP);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, to);
      return;
    }
    // Longer trips take a little longer, but never less than half a second or more than a second and a half.
    const duration = Math.min(1500, Math.max(600, Math.abs(to - from) * 0.45));
    let started: number | null = null;
    cancelAnimationFrame(frame.current);
    const step = (now: number) => {
      started ??= now;
      const progress = Math.min(1, (now - started) / duration);
      window.scrollTo(0, from + (to - from) * glide(progress) + Math.sign(to - from) * giveFor(to - from) * settle(progress));
      if (progress < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const elements = items.map((item) => document.getElementById(item.id)).filter((element): element is HTMLElement => element !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className={styles.tocNav}>
      <ul className={styles.toc}>
        {items.map((item) => (
          <li key={item.id}>
            <a
              aria-current={item.id === activeId ? "true" : undefined}
              className={item.id === activeId ? styles.tocActive : undefined}
              href={`#${item.id}`}
              onClick={(event) => goTo(event, item.id)}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
