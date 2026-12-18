import { createTraces, toPath } from "../library/circuit";

const tones = [
  { ground: "bg-accent", line: "text-white" },
  { ground: "bg-mist", line: "text-ink" },
  { ground: "bg-slate", line: "text-accent-soft" },
];

// Shows the project image, or a drawn stand-in that says the image is missing.
export const ProjectArt = ({ project, index, wide = false }) => {
  if (project.image) {
    return (
      <img
        src={(wide && project.wideImage) || project.image}
        alt={`${project.name} screenshot`}
        loading="lazy"
        className="h-full w-full object-cover object-top"
      />
    );
  }

  const tone = tones[index % tones.length];
  const traces = createTraces({
    seed: 21 + index,
    width: 800,
    height: 800,
    count: 22,
    step: 40,
  });

  return (
    <div className={`relative h-full w-full ${tone.ground} ${tone.line}`}>
      <svg
        viewBox="0 0 800 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        aria-hidden="true"
      >
        {traces.map((points, i) => (
          <g key={i}>
            <path d={toPath(points)} />
            <circle cx={points[0][0]} cy={points[0][1]} r="10" />
          </g>
        ))}
      </svg>
      <span className="absolute top-4 left-4 rounded-md bg-ink px-3 py-1.5 text-sm font-semibold text-white">
        Image not added
      </span>
    </div>
  );
};
