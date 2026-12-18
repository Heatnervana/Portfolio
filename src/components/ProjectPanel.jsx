import {
  Bot,
  Bus,
  ClipboardCheck,
  Clock,
  Download,
  FileSearch,
  HandCoins,
  History,
  MessageCircle,
  MessageSquareText,
  Printer,
  Route,
  Save,
  ScanBarcode,
  ScanText,
  Search,
  Upload,
  UserRound,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { lookOf } from "../library/journey";
import { lockScroll, prefersReducedMotion } from "../library/motion";

// The icon names that src/data/site.js may use for a step or a kind of work.
const icons = {
  ask: MessageCircle,
  barcode: ScanBarcode,
  bot: Bot,
  bus: Bus,
  clock: Clock,
  download: Download,
  find: FileSearch,
  history: History,
  pay: HandCoins,
  person: UserRound,
  print: Printer,
  reply: MessageSquareText,
  review: ClipboardCheck,
  route: Route,
  save: Save,
  scan: ScanText,
  search: Search,
  tool: Wrench,
  upload: Upload,
  wallet: Wallet,
};

// Dark text on a light colour, white on a dark one.
function textOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#0e1116" : "#ffffff";
}

// True once the element has scrolled into view inside the panel.
function useSeen(threshold = 0.35) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        watcher.disconnect();
      },
      { root: ref.current.closest("dialog"), threshold },
    );
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [threshold]);
  return [ref, seen];
}

// A part of the panel that prints in from the bottom up, like the objects on the board.
const Printed = ({ as = "div", order = 0, className = "", children }) => {
  const Tag = as;
  const [ref, seen] = useSeen();
  return (
    <Tag
      ref={ref}
      style={{ "--order": order }}
      className={`printed ${seen ? "is-in" : ""} ${className}`}
    >
      {children}
    </Tag>
  );
};

// A fact's value. One that starts with a number counts up to it.
const Figure = ({ value }) => {
  const [ref, seen] = useSeen();
  const [, digits, rest] = value.match(/^([\d,]+)(.*)$/) ?? [];
  const target = digits ? Number(digits.replace(/,/g, "")) : null;
  const counts = target !== null && !prefersReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!seen || !counts) return undefined;
    const began = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, (now - began) / 1100);
      setCount(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [seen, counts, target]);

  return (
    <dd ref={ref} className="case-figure">
      <span aria-hidden="true">
        {counts ? `${count.toLocaleString("en-US")}${rest}` : value}
      </span>
      <span className="sr-only">{value}</span>
    </dd>
  );
};

// The steps as stops along one trace. The trace runs from pad to pad, switching
// sides each time, and is drawn as the steps come into view.
const Flow = ({ steps }) => {
  const list = useRef(null);
  const [trace, setTrace] = useState(null);
  const [seen, setSeen] = useState(0);
  const [reached, setReached] = useState(0);
  const still = prefersReducedMotion();
  const shown = still ? steps.length : reached;

  // Lay the trace through the middle of every pad, with 45 degree bends.
  useLayoutEffect(() => {
    const element = list.current;
    const measure = () => {
      const pads = [...element.querySelectorAll(".flow-pad")].map((pad) => ({
        x: pad.offsetLeft + pad.offsetWidth / 2,
        top: pad.offsetTop,
        bottom: pad.offsetTop + pad.offsetHeight,
      }));
      if (!pads.length) return;
      const points = [[pads[0].x, (pads[0].top + pads[0].bottom) / 2]];
      const arrive = [0];
      let length = 0;
      const lineTo = (x, y) => {
        const [fromX, fromY] = points[points.length - 1];
        length += Math.hypot(x - fromX, y - fromY);
        points.push([x, y]);
      };
      for (let i = 1; i < pads.length; i += 1) {
        const from = pads[i - 1];
        const to = pads[i];
        const side = Math.sign(to.x - from.x);
        const bend = Math.min(12, (to.top - from.bottom) / 2);
        const across = to.top - bend - 8;
        lineTo(from.x, across - bend);
        lineTo(from.x + side * bend, across);
        lineTo(to.x - side * bend, across);
        lineTo(to.x, across + bend);
        lineTo(to.x, to.top);
        arrive.push(length);
        lineTo(to.x, i === pads.length - 1 ? (to.top + to.bottom) / 2 : to.bottom);
      }
      setTrace({
        d: `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`,
        length,
        arrive,
      });
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [steps]);

  // Note how far down the list the reader has scrolled.
  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const step = Number(entry.target.dataset.step);
          setSeen((before) => Math.max(before, step + 1));
          watcher.unobserve(entry.target);
        }
      },
      { root: list.current.closest("dialog"), threshold: 0.5 },
    );
    list.current.querySelectorAll("[data-step]").forEach((step) => watcher.observe(step));
    return () => watcher.disconnect();
  }, [steps]);

  // The trace reaches one more step at a time, and hurries when the reader is ahead of it.
  useEffect(() => {
    if (reached >= seen) return undefined;
    const wait = seen - reached > 1 ? 230 : 430;
    const timer = setTimeout(() => setReached((n) => n + 1), reached ? wait : 700);
    return () => clearTimeout(timer);
  }, [seen, reached]);

  const drawn = trace && shown ? trace.arrive[shown - 1] : 0;
  const done = shown === steps.length;

  return (
    <div ref={list} className="flow">
      {trace && (
        <svg className="flow-trace" aria-hidden="true">
          <path
            d={trace.d}
            style={{
              strokeDasharray: trace.length,
              strokeDashoffset: trace.length - (done ? trace.length : drawn),
            }}
          />
        </svg>
      )}
      {trace && done && !still && (
        <span
          className="flow-signal"
          style={{ offsetPath: `path("${trace.d}")` }}
          aria-hidden="true"
        />
      )}
      <ol className="flow-steps">
        {steps.map(({ icon, title, detail }, i) => {
          const Icon = icons[icon] ?? Search;
          return (
            <li
              key={title}
              data-step={i}
              className={`flow-step ${i < shown ? "is-in" : ""}`}
            >
              <span className="flow-pad">
                <Icon size={26} strokeWidth={2.2} aria-hidden="true" />
                <span className="flow-number" aria-hidden="true">
                  {i + 1}
                </span>
              </span>
              <div className="flow-text">
                <h5 className="text-xl leading-tight font-extrabold">{title}</h5>
                <p className="mt-1">{detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const Case = ({ project, onClose }) => (
  <div className="p-gutter">
    <div className="flex items-start justify-between gap-6">
      <div>
        <h3
          id="project-panel-title"
          className="face-bold text-[clamp(2.25rem,6vw,4rem)] leading-none"
        >
          {project.name}
        </h3>
        <p className="mt-3 font-semibold">
          {[project.category, project.status].filter(Boolean).join(", ")}
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close project"
        className="btn case-close w-12 flex-none !px-0"
      >
        <X size={22} aria-hidden="true" />
      </button>
    </div>
    <p className="face-regular mt-7 text-[clamp(1.6rem,3vw,2.25rem)] leading-tight">
      {project.tagline}
    </p>
    {/* Anything a project has not been given yet is left out. */}
    {project.summary && <p className="mt-4 max-w-[34rem] text-lg">{project.summary}</p>}

    {project.facts.length > 0 && (
      <dl className="case-tiles mt-8">
        {project.facts.map(({ value, label }, i) => (
          <Printed key={label} order={i} className="case-tile">
            <dt>{label}</dt>
            <Figure value={value} />
          </Printed>
        ))}
      </dl>
    )}
    {project.kinds && (
      <dl className="case-tiles mt-8">
        {project.kinds.map(({ icon, name, detail }, i) => {
          const Icon = icons[icon] ?? Bot;
          return (
            <Printed key={name} order={i} className="case-tile case-kind">
              <dt className="case-figure">
                <Icon size={30} strokeWidth={2.2} aria-hidden="true" />
                {name}
              </dt>
              <dd>{detail}</dd>
            </Printed>
          );
        })}
      </dl>
    )}

    {project.steps.length > 0 && (
      <>
        <h4 className="mt-10 text-2xl leading-tight font-extrabold">How it works</h4>
        <Flow steps={project.steps} />
      </>
    )}

    {project.image && (
      <Printed className="mt-10">
        <img
          src={project.wideImage || project.image}
          alt={`${project.name} screenshot`}
          loading="lazy"
          className="notch aspect-[16/10] w-full object-cover object-top"
        />
      </Printed>
    )}

    {(project.tech.length > 0 || project.role) && (
      <dl className="mt-10 grid gap-7 sm:grid-cols-[3fr_2fr]">
        {project.tech.length > 0 && (
          <div>
            <dt className="text-lg font-extrabold">Built with</dt>
            <dd className="mt-3">
              <ul className="flex flex-wrap gap-2">
                {project.tech.map((name, i) => (
                  <Printed as="li" key={name} order={i} className="case-chip">
                    {name}
                  </Printed>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {project.role && (
          <div>
            <dt className="text-lg font-extrabold">My role</dt>
            <dd className="mt-3">{project.role}</dd>
          </div>
        )}
      </dl>
    )}
    {project.liveUrl && (
      <p className="mt-10">
        <a className="btn case-live" href={project.liveUrl} target="_blank" rel="noreferrer">
          Open live site
        </a>
      </p>
    )}
  </div>
);

export const ProjectPanel = ({ project, onClose }) => {
  const ref = useRef(null);
  // The last project stays in place while the panel slides shut, and each
  // opening starts the animations again.
  const [previous, setPrevious] = useState(project);
  const [shown, setShown] = useState(project);
  const [opened, setOpened] = useState(0);
  if (project !== previous) {
    setPrevious(project);
    if (project) {
      setShown(project);
      setOpened(opened + 1);
    }
  }

  useEffect(() => {
    if (!project) return undefined;
    ref.current.showModal();
    lockScroll(true);
    return () => lockScroll(false);
  }, [project]);

  const look = shown && lookOf(shown.id);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      aria-labelledby="project-panel-title"
      data-lenis-prevent
      className="panel overflow-y-auto"
      style={
        look && {
          "--case-ground": look.ground,
          "--case-board": look.mask,
          "--case-ink": look.ink,
          "--case-copper": look.copper,
          "--case-on-copper": textOn(look.copper),
        }
      }
    >
      {shown && (
        <Case key={opened} project={shown} onClose={() => ref.current.close()} />
      )}
    </dialog>
  );
};
