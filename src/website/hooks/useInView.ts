"use client";

import { useEffect, useRef, useState } from "react";

// Any element with a bounding box: HTML or SVG.
type Observable = HTMLElement | SVGElement;

/**
 * Tells you when an element has scrolled into view, once. After it first appears it stays "seen",
 * so scrolling up and down a little never replays an animation.
 */
export function useInView<Target extends Observable>(threshold = 0.2) {
  const ref = useRef<Target>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [seen, threshold]);

  return { ref, seen };
}
