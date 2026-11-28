"use client";

import { useEffect, useRef } from "react";

// The resting drift: one copy of the text every 40 seconds, matching the CSS fallback.
const REST_SECONDS = 40;

/**
 * The footer headline drifting sideways. Scrolling speeds it up and scrolling back up reverses it, then
 * it eases back to its resting drift. It only runs while on screen; without JavaScript the CSS drift
 * runs instead, and with reduced motion it stays still.
 */
export function ScrollMarquee({ text, className, trackClassName }: { text: string; className: string; trackClassName: string }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    track.dataset.driven = "true";

    let x = 0;
    let boost = 0;
    let direction = 1;
    let lastY = window.scrollY;
    let lastTime = 0;
    let frame = 0;

    const tick = (time: number) => {
      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (dy !== 0) direction = Math.sign(dy);
      const half = track.scrollWidth / 2;
      const boostTarget = Math.min(half * 0.8, (Math.abs(dy) / dt) * 0.8);
      boost += (boostTarget - boost) * (1 - Math.exp(-6 * dt));
      x -= direction * (half / REST_SECONDS + boost) * dt;
      // Two copies of the text: wrapping at half the width makes the loop seamless.
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      window.cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      lastTime = 0;
      lastY = window.scrollY;
      frame = window.requestAnimationFrame(tick);
    });
    observer.observe(track);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      delete track.dataset.driven;
      track.style.transform = "";
    };
  }, []);

  return (
    <div aria-hidden="true" className={className}>
      <div className={trackClassName} ref={trackRef}>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
