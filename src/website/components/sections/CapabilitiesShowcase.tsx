"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { capabilities } from "../../data/features";
import { smoothScrollTo } from "../../hooks/smoothScroll";
import { useScrollProgress } from "../../hooks/useScrollProgress";
import { Container, Section } from "../layout/Layout";
import { ArrowRightIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";
import { FeatureVisual } from "../visualizations/FeatureVisual";
import styles from "./CapabilitiesShowcase.module.css";

const accents = [
  "linear-gradient(135deg, #d4ff2e, #b4e61f)",
  "linear-gradient(135deg, #5aa2ff, #8cc2ff)",
  "linear-gradient(135deg, #d4ff2e, #2878f5)",
  "linear-gradient(135deg, #2878f5, #5aa2ff)",
  "linear-gradient(135deg, #8cc2ff, #2878f5)",
];

const shapes = ["square", "circle", "roundLeft", "roundRight", "circle"] as const;

const glyphs = [
  "M13 3 6 13h5l-1 8 8-11h-5Z",
  "m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z",
  "M5 5h6v6H5zM13 13h6v6h-6z",
  "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z",
  "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
];

const steps = capabilities.length;
const order = (index: number) => ({ "--i": index }) as CSSProperties;

// Pinning needs a mouse or trackpad, room on screen and motion allowed; otherwise the list stays as it is.
const PIN_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
// Space kept free above the pinned content for the floating header.
const HEADER_ROOM = 96;

/**
 * The light "everything you need" band: a big headline with numbered pills on the left, and rows on
 * the right. Choosing a row (or a pill) opens it to show the explanation and a picture of that
 * capability on a coloured card.
 *
 * On desktop the band slides over the hero like a sheet (`--enter`), then holds still while scrolling
 * walks through the capabilities one by one (`--pin`), and tucks its corners in as it leaves (`--leave`).
 */
export function CapabilitiesShowcase() {
  const [activeId, setActiveId] = useState(capabilities[0].id);
  const [pinned, setPinned] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(false);
  const stepRef = useRef(0);
  // After a click, scrolling glides toward that step; the steps passed on the way are not opened.
  const headingFor = useRef<number | null>(null);
  const headingTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(headingTimer.current), []);

  useEffect(() => {
    pinnedRef.current = pinned;
  }, [pinned]);

  // Pin only when the media query matches and the content fits on screen, with a little slack so it
  // does not flip on and off while a row opens.
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const media = window.matchMedia(PIN_QUERY);
    const check = () => {
      const room = window.innerHeight - HEADER_ROOM;
      const height = content.offsetHeight;
      setPinned((current) => media.matches && (current ? height <= room + 32 : height <= room));
    };
    const observer = new ResizeObserver(check);
    observer.observe(content);
    media.addEventListener("change", check);
    window.addEventListener("resize", check);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  useScrollProgress(sectionRef, ["enter", "leave"]);
  useScrollProgress(trackRef, ["pin"], ({ pin }) => {
    if (!pinnedRef.current || pin === undefined) return;
    const step = Math.min(steps - 1, Math.floor(pin * steps));
    if (headingFor.current !== null) {
      if (step !== headingFor.current) return;
      headingFor.current = null;
    }
    if (step === stepRef.current) return;
    stepRef.current = step;
    setActiveId(capabilities[step].id);
  });

  const choose = (index: number) => {
    setActiveId(capabilities[index].id);
    stepRef.current = index;
    const track = trackRef.current;
    if (!pinnedRef.current || !track) return;
    // Scroll to the middle of that capability's stretch so the page and the open row agree.
    const top = track.getBoundingClientRect().top + window.scrollY;
    const room = track.offsetHeight - window.innerHeight;
    headingFor.current = index;
    // If the visitor scrolls elsewhere before arriving, the scroll takes over again.
    window.clearTimeout(headingTimer.current);
    headingTimer.current = window.setTimeout(() => (headingFor.current = null), 1500);
    smoothScrollTo(top + ((index + 0.5) / steps) * room);
  };

  return (
    <Section className={styles.sheet} id="capabilities" ref={sectionRef} tone="light">
      <div className={pinned ? styles.track : undefined} ref={trackRef} style={{ "--steps": steps } as CSSProperties}>
        <div className={pinned ? styles.sticky : undefined}>
          <Container>
            <div className={`${styles.layout} ${pinned ? styles.layoutPinned : ""}`} ref={contentRef}>
              <div className={styles.intro}>
                <Reveal as="h2" className={styles.title} variant="mask">
                  Everything you need to release with control.
                </Reveal>
                <Reveal aria-label="Choose a capability" className={styles.pills} role="group" stagger variant="pop">
                  {capabilities.map((capability, index) => (
                    <button
                      aria-label={`${capability.number}: ${capability.title}`}
                      aria-pressed={capability.id === activeId}
                      className={`${styles.pill} ${styles[shapes[index % shapes.length]]} ${capability.id === activeId ? styles.pillActive : ""}`}
                      key={capability.id}
                      onClick={() => choose(index)}
                      style={order(index)}
                      type="button"
                    >
                      {capability.number}
                    </button>
                  ))}
                </Reveal>
                {pinned ? <span aria-hidden="true" className={styles.progress} /> : null}
              </div>

              <Reveal as="ul" className={styles.list} stagger variant="slideX">
                {capabilities.map((capability, index) => {
                  const open = capability.id === activeId;
                  return (
                    <li className={`${styles.item} ${open ? styles.itemActive : ""}`} key={capability.id} style={order(index)}>
                      <h3 className={styles.heading}>
                        <button aria-controls={`cap-${capability.id}`} aria-expanded={open} className={styles.trigger} onClick={() => choose(index)} type="button">
                          <span aria-hidden="true" className={styles.tile} style={{ background: accents[index % accents.length] }}>
                            <svg fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="22">
                              <path d={glyphs[index % glyphs.length]} />
                            </svg>
                          </span>
                          <span className={styles.itemTitle}>{capability.title}</span>
                        </button>
                      </h3>
                      <div className={`${styles.body} ${open ? styles.bodyOpen : ""}`} id={`cap-${capability.id}`} inert={!open}>
                        <div className={styles.bodyClip}>
                          <div className={styles.bodyInner}>
                            <div className={styles.copy}>
                              <p>{capability.text}</p>
                              <Link className={styles.learn} href={capability.href}>
                                Learn more
                                <span>
                                  <ArrowRightIcon size={18} />
                                </span>
                              </Link>
                            </div>
                            <div className={styles.stage} style={{ background: accents[index % accents.length] }}>
                              <div className={styles.window}>
                                <FeatureVisual kind={capability.visual} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </Reveal>
            </div>
          </Container>
        </div>
      </div>
    </Section>
  );
}
