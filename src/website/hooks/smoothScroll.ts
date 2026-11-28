"use client";

/**
 * Smooth wheel and trackpad scrolling for the marketing site. Wheel input sets a target and the page
 * glides toward it each frame using the browser's own scroll position, so sticky elements, the
 * scrollbar, keyboard scrolling, anchor links and `window.scrollTo` keep working normally.
 *
 * It stays out of the way for touch screens (no wheel events), reduced motion, pinch zoom (ctrl+wheel),
 * mostly-sideways gestures, a page whose scrolling is locked (an open menu) and any scrollable box under
 * the pointer that can still move in that direction. Mark an area with `data-native-scroll` to opt out.
 */

// How quickly the page catches up with the target: higher is snappier. Frame-rate independent.
const CATCH_UP = 9;
const LINE_HEIGHT = 16;

let target = 0;
let current = 0;
let frame = 0;
let lastTime = 0;
let animating = false;

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
const clampY = (y: number) => Math.min(maxScroll(), Math.max(0, y));

function step(time: number) {
  const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 1 / 60;
  lastTime = time;
  current += (target - current) * (1 - Math.exp(-CATCH_UP * dt));
  if (Math.abs(target - current) < 0.5) current = target;
  window.scrollTo({ top: current, behavior: "instant" });
  if (current === target) {
    stop();
    return;
  }
  frame = window.requestAnimationFrame(step);
}

function start() {
  if (animating) return;
  animating = true;
  lastTime = 0;
  frame = window.requestAnimationFrame(step);
}

function stop() {
  animating = false;
  window.cancelAnimationFrame(frame);
  frame = 0;
}

/** Whether something under the pointer would scroll itself instead of the page. */
function scrollsItself(start: EventTarget | null, deltaY: number) {
  let node = start instanceof Element ? start : null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node instanceof HTMLElement) {
      if (node.dataset.nativeScroll !== undefined) return true;
      const { overflowY } = getComputedStyle(node);
      if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) {
        const atTop = node.scrollTop <= 0;
        const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
        if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

function pageLocked() {
  return getComputedStyle(document.body).overflow === "hidden" || getComputedStyle(document.documentElement).overflow === "hidden";
}

function onWheel(event: WheelEvent) {
  if (event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (pageLocked() || scrollsItself(event.target, event.deltaY)) return;

  const unit = event.deltaMode === 1 ? LINE_HEIGHT : event.deltaMode === 2 ? window.innerHeight : 1;
  event.preventDefault();
  if (!animating) target = current = window.scrollY;
  target = clampY(target + event.deltaY * unit);
  start();
}

// Scrolling that did not come from the wheel (keys, scrollbar, links, other code) becomes the new start.
function onScroll() {
  if (!animating) target = current = window.scrollY;
}

function interrupt() {
  if (animating) stop();
  target = current = window.scrollY;
}

/** Glides the page to `y` with the same motion as the wheel, or jumps there with reduced motion. */
export function smoothScrollTo(y: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: y, behavior: "instant" });
    return;
  }
  if (!animating) current = window.scrollY;
  target = clampY(y);
  start();
}

/** Turns smooth scrolling on and returns a function that turns it off. Skipped with reduced motion. */
export function enableSmoothScroll() {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let enabled = false;

  const on = () => {
    if (enabled || motion.matches) return;
    enabled = true;
    target = current = window.scrollY;
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", interrupt);
    window.addEventListener("pointerdown", interrupt);
  };
  const off = () => {
    if (!enabled) return;
    enabled = false;
    stop();
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("keydown", interrupt);
    window.removeEventListener("pointerdown", interrupt);
  };
  const onMotionChange = () => (motion.matches ? off() : on());

  on();
  motion.addEventListener("change", onMotionChange);
  return () => {
    motion.removeEventListener("change", onMotionChange);
    off();
  };
}
