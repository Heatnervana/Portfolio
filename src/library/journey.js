import { useSyncExternalStore } from "react";
import { projectLooks, PROJECTS, stops } from "../data/stops";
import { prefersReducedMotion, scrollToStop } from "./motion";

// Turns the scroll position into a place on the board.
// position 0 is the first stop, 1 the second, and 1.5 is halfway between stops 1 and 2.
// swap says what the Projects stop is showing: from one look to another, t of the way there.
// null is the overview, otherwise it is a project's id.
export const journey = {
  position: 0,
  toolsOpen: false,
  swap: { from: null, to: null, t: 1 },
};
const SWAP_SECONDS = 0.7;

const listeners = new Set();
let active = 0;
let toolsOpen = false;
// The stop the arrow keys are heading for, while the page is still on its way there.
let aim = null;

// Colours are blended as light, the way the 3D scene does it, so the page and the board match.
const toLight = (hex) =>
  [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const toCss = (light) =>
  `rgb(${light
    .map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))
    .map((v) => Math.round(v * 255))
    .join(" ")})`;
const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Dark text on a light colour, white on a dark one.
export function textOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#0e1116" : "#ffffff";
}

export const lookOf = (project) =>
  projectLooks.find(({ id }) => id === project) ?? stops[PROJECTS];

function groundAt(i) {
  if (i !== PROJECTS) return toLight(stops[i].ground);
  const { from, to, t } = journey.swap;
  return mixed(toLight(lookOf(from).ground), toLight(lookOf(to).ground), t);
}

function lookAt(i) {
  if (i !== PROJECTS) return stops[i];
  const { from, to, t } = journey.swap;
  return lookOf(t < 0.5 ? from : to);
}

const ease = (t) => t * t * (3 - 2 * t);

function locate(sections) {
  const y = window.scrollY;
  const view = window.innerHeight;
  const spans = sections.map((section) => {
    const top = section.offsetTop;
    return [top, Math.max(top, top + section.offsetHeight - view)];
  });
  for (let i = 0; i < spans.length - 1; i += 1) {
    const leave = spans[i][1];
    const arrive = spans[i + 1][0];
    if (y <= leave) return i;
    if (y < arrive) return i + ease((y - leave) / (arrive - leave));
  }
  return spans.length - 1;
}

let barColour = "";
function paint(position) {
  const from = Math.floor(position);
  const to = Math.min(from + 1, stops.length - 1);
  const ground = mixed(groundAt(from), groundAt(to), position - from);
  const { ink, copper } = lookAt(Math.round(position));
  const root = document.documentElement.style;
  root.setProperty("--ground", toCss(ground));
  root.setProperty("--ink", ink);
  root.setProperty("--copper", copper);
  root.setProperty("--along", position / (stops.length - 1));
  // A phone's browser bar takes the same colour as the page under it.
  const bar = toCss(ground);
  if (bar !== barColour) {
    barColour = bar;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bar);
  }
}

const emit = () => listeners.forEach((listener) => listener());

export function startJourney() {
  const sections = stops.map(({ id }) => document.getElementById(id));
  const panels = sections.map((section) => section.querySelector("[data-panel]"));
  const still = prefersReducedMotion();

  const update = () => {
    const exact = locate(sections);
    journey.position = still ? Math.round(exact) : exact;
    paint(journey.position);
    panels.forEach((panel, i) => {
      const away = Math.abs(exact - i);
      panel.style.setProperty("--near", Math.max(0, 1 - away * 4).toFixed(3));
    });
    if (aim !== null && Math.abs(exact - aim) < 0.02) aim = null;
    const next = Math.round(exact);
    if (next !== active) {
      active = next;
      if (next !== 0) setTools(false);
      emit();
    }
  };

  // The left and right arrow keys go to the stop before and the stop after.
  // Typing in the form and reading an opened project keep the arrows for themselves.
  const onKey = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("dialog[open]")) return;
    // Pressed again on the way, the next stop is counted from where the page is heading.
    const to = Math.min(stops.length - 1, Math.max(0, (aim ?? active) + step));
    if (to === (aim ?? active)) return;
    event.preventDefault();
    visit(stops[to].id);
    aim = to;
  };
  // Scrolling by hand takes over from the keys.
  const letGo = () => {
    aim = null;
  };

  const resize = new ResizeObserver(update);
  resize.observe(document.body);
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("keydown", onKey);
  window.addEventListener("wheel", letGo, { passive: true });
  window.addEventListener("touchstart", letGo, { passive: true });
  update();

  return () => {
    resize.disconnect();
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("wheel", letGo);
    window.removeEventListener("touchstart", letGo);
  };
}

function showTools(open) {
  if (toolsOpen === open) return;
  toolsOpen = open;
  journey.toolsOpen = open;
  emit();
}

// Opened on purpose, the tools stay open until they are closed on purpose.
let toolsPinned = false;
export function setTools(open) {
  toolsPinned = open;
  showTools(open);
}
export const toggleTools = () => setTools(!(toolsPinned && toolsOpen));

// Opened by pointing at the chip, they close again when the pointer leaves it.
export function hoverTools(over) {
  if (!toolsPinned) showTools(over);
}

function showProject(id) {
  const { swap } = journey;
  if (swap.to === id) return;
  const running = swap.t < 1;
  swap.from = swap.to;
  swap.to = id;
  swap.t = prefersReducedMotion() ? 1 : 0;
  emit();
  paint(journey.position);
  if (running || swap.t === 1) return;

  let last = performance.now();
  const step = (now) => {
    swap.t = Math.min(1, swap.t + Math.max(0, now - last) / 1000 / SWAP_SECONDS);
    last = now;
    paint(journey.position);
    if (swap.t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Going to Projects always starts at the overview.
export function visit(id) {
  aim = null;
  if (id === stops[PROJECTS].id) showProject(null);
  scrollToStop(id);
}

export function visitProject(id) {
  showProject(id);
  scrollToStop(stops[PROJECTS].id);
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useActiveStop = () => useSyncExternalStore(subscribe, () => active);
export const useToolsOpen = () =>
  useSyncExternalStore(subscribe, () => toolsOpen);
export const useProject = () =>
  useSyncExternalStore(subscribe, () => journey.swap.to);
