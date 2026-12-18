import { useEffect, useRef } from "react";
import { journey, setTools } from "../library/journey";
import { prefersReducedMotion } from "../library/motion";

// Hovering opens the tools and leaving closes them. A press keeps them open until the next press.
let pinned = false;
function onChip(action, over) {
  if (action === "hover") {
    if (!pinned) setTools(over);
  } else if (action === "press") {
    pinned = !(pinned && journey.toolsOpen);
    setTools(pinned);
  } else {
    pinned = false;
    setTools(false);
  }
}

export const BoardScene = () => {
  const holder = useRef(null);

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
        }
      })
      // Without WebGL the page still works as plain text on colour.
      .catch(() => canvas.remove());

    return () => {
      cancelled = true;
      stop?.();
      canvas.remove();
      document.documentElement.classList.remove("has-board");
    };
  }, []);

  return <div ref={holder} aria-hidden="true" className="fixed inset-0" />;
};
