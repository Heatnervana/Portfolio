import { useEffect, useRef, useState } from "react";
import { hoverTools, setTools, toggleTools } from "../library/journey";
import { prefersReducedMotion } from "../library/motion";

// Hovering opens the tools and leaving closes them. A press keeps them open until the next press.
function onChip(action, over) {
  if (action === "hover") hoverTools(over);
  else if (action === "press") toggleTools();
  else setTools(false);
}

// The pins of the loading chip, clockwise from the top left. Each is a short line.
const PINS = [18, 24, 30].flatMap((at) => [
  [at, 5, at, 10],
  [38, at, 43, at],
  [48 - at, 38, 48 - at, 43],
  [5, 48 - at, 10, 48 - at],
]);
const pins = [0, 1, 2, 3].flatMap((side) => PINS.filter((_, i) => i % 4 === side));

export const BoardScene = () => {
  const holder = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.className = "h-full w-full";
    holder.current.append(canvas);
    let stop = null;
    let cancelled = false;

    import("./board")
      .then(({ createBoard }) =>
        createBoard(canvas, { still: prefersReducedMotion(), onChip }),
      )
      .then((dispose) => {
        if (cancelled) dispose();
        else {
          stop = dispose;
          document.documentElement.classList.add("has-board");
          setLoading(false);
        }
      })
      // Without WebGL the page still works as plain text on colour.
      .catch(() => {
        canvas.remove();
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      stop?.();
      canvas.remove();
      document.documentElement.classList.remove("has-board");
    };
  }, []);

  return (
    <>
      <div ref={holder} aria-hidden="true" className="fixed inset-0" />
      {/* The board is a large download, so a slow connection sees this first. */}
      {loading && (
        <p role="status" className="board-loading">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <rect x="12" y="12" width="24" height="24" rx="3" />
            {pins.map(([x1, y1, x2, y2], i) => (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </svg>
          Loading the 3D board
        </p>
      )}
    </>
  );
};
