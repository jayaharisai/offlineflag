"use client";

import { useEffect, useRef } from "react";
import styles from "./HeroGrid.module.css";

/** Grid squares are 5.5rem, the same as the faint grid the hero draws without JavaScript. */
const CELL_REM = 5.5;
/** How far (in rem) the rubber effect reaches around the pointer. */
const REACH_REM = 9;
/** How much squares at the pointer stretch: 0.45 means they grow to 145% of their size. */
const STRETCH = 0.45;

/**
 * A rubbery grid. While the mouse is over the hero, the grid is redrawn on a canvas as if it were
 * a stretchy sheet: squares under the pointer swell outward, the lines pick up a small lime tint, and
 * the sheet follows the pointer with gentle easing. When the mouse leaves, it eases back. Touch screens and reduced motion keep the plain grid.
 */
export function HeroGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !hero || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    let width = 0;
    let height = 0;
    let ratio = 1;
    let cell = 88;
    let reach = 144;
    let frame = 0;

    // The sheet's centre (x, y) glides toward the pointer, and `power` is how strongly it is stretched.
    const spring = { x: 0, y: 0, power: 0 };
    const target = { x: 0, y: 0, power: 0 };

    const resize = () => {
      const box = hero.getBoundingClientRect();
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      cell = parseFloat(getComputedStyle(document.documentElement).fontSize) * CELL_REM;
      reach = parseFloat(getComputedStyle(document.documentElement).fontSize) * REACH_REM;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (spring.power > 0) draw();
    };

    /** Moves a point away from the sheet's centre; the closer it is, the more it is pushed. */
    const warp = (x: number, y: number) => {
      const dx = x - spring.x;
      const dy = y - spring.y;
      const closeness = Math.exp(-((dx * dx + dy * dy) / (reach * reach)));
      const scale = 1 + STRETCH * spring.power * closeness;
      return { x: spring.x + dx * scale, y: spring.y + dy * scale, closeness };
    };

    const stroke = (x: number, y: number, nextX: number, nextY: number, closeness: number) => {
      const glow = Math.max(0, closeness * spring.power);
      context.strokeStyle = `rgba(${255 - Math.round(43 * glow)}, 255, ${255 - Math.round(209 * glow)}, ${0.045 + 0.13 * glow})`;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(nextX, nextY);
      context.stroke();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;
      const startX = ((width - cell) / 2) % cell;
      const step = 8;

      for (let lineX = startX - cell; lineX <= width + cell; lineX += cell) {
        let previous = warp(lineX, 0);
        for (let y = step; y <= height + step; y += step) {
          const point = warp(lineX, y);
          stroke(previous.x, previous.y, point.x, point.y, (previous.closeness + point.closeness) / 2);
          previous = point;
        }
      }
      for (let lineY = 0; lineY <= height + cell; lineY += cell) {
        let previous = warp(startX - cell, lineY);
        for (let x = startX - cell + step; x <= width + cell; x += step) {
          const point = warp(x, lineY);
          stroke(previous.x, previous.y, point.x, point.y, (previous.closeness + point.closeness) / 2);
          previous = point;
        }
      }
    };

    let last = 0;
    const tick = (now: number) => {
      // Plain exponential easing, measured in real time so it feels the same at any frame rate: no overshoot, no wobble.
      const seconds = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      const follow = 1 - Math.exp(-seconds / 0.22);
      const fade = 1 - Math.exp(-seconds / 0.38);
      spring.x += (target.x - spring.x) * follow;
      spring.y += (target.y - spring.y) * follow;
      spring.power += (target.power - spring.power) * fade;
      draw();

      const moving = Math.abs(target.x - spring.x) + Math.abs(target.y - spring.y) > 0.3;
      const fading = Math.abs(target.power - spring.power) > 0.003;
      if (moving || fading) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        last = 0;
        if (target.power === 0) {
          spring.power = 0;
          hero.removeAttribute("data-grid-live");
          context.clearRect(0, 0, width, height);
        }
      }
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = hero.getBoundingClientRect();
      target.x = event.clientX - box.left;
      target.y = event.clientY - box.top;
      if (target.power === 0) {
        // First touch of the hero: start at the pointer so the sheet swells in place instead of sliding in.
        spring.x = target.x;
        spring.y = target.y;
        hero.setAttribute("data-grid-live", "true");
      }
      target.power = 1;
      wake();
    };
    const onLeave = () => {
      target.power = 0;
      wake();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(hero);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      observer.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeAttribute("data-grid-live");
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas aria-hidden="true" className={styles.canvas} ref={canvasRef} />;
}
