import Lenis from "lenis";

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis = null;

export function startSmoothScroll() {
  if (prefersReducedMotion()) return () => {};
  lenis = new Lenis({ lerp: 0.1, autoRaf: true });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToStop(id) {
  const element = document.getElementById(id);
  if (lenis) {
    // Given an element, Lenis measures from its last known position and lands short
    // if the page has just moved. So measure from where the page really is.
    const top = element.getBoundingClientRect().top + window.scrollY;
    lenis.scrollTo(top, { duration: 1.8, force: true });
  }
  else element.scrollIntoView();
}

export function lockScroll(locked) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (locked) lenis?.stop();
  else lenis?.start();
}
