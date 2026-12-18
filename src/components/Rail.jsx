import { stops } from "../data/stops";
import { useActiveStop, visit } from "../library/journey";

// The trace along the bottom: it fills with copper as the signal reaches each stop.
export const Rail = () => {
  const active = useActiveStop();
  return (
    <nav aria-label="Stops" className="rail" style={{ "--stops": stops.length }}>
      <span className="rail-line" aria-hidden="true">
        <span />
      </span>
      <ol>
        {stops.map(({ id, label }, i) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={i === active ? "step" : undefined}
              data-passed={i <= active || undefined}
              onClick={(event) => {
                event.preventDefault();
                visit(id);
              }}
            >
              <span className="rail-pad" aria-hidden="true" />
              <span className="rail-label">{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};
