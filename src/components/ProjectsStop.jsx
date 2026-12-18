import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { projects } from "../data/site";
import { lookOf, useProject, visit, visitProject } from "../library/journey";
import { Stop } from "./Stop";

const kindOf = ({ category, status }) =>
  [category, status].filter(Boolean).join(", ");

// One project in the list. The two bands are its colour code, like the bands on a resistor:
// the colour the board turns when it is opened, and the colour of its traces.
const ProjectRow = ({ project }) => {
  const look = lookOf(project.id);
  return (
    <li>
      <button
        type="button"
        className="project-row"
        style={{ "--band-board": look.mask, "--band-trace": look.copper }}
        onClick={() => visitProject(project.id)}
      >
        <span className="project-bands" aria-hidden="true" />
        <span className="project-row-head">
          <span className="project-row-name">{project.name}</span>
          {project.status && <span className="project-row-status">{project.status}</span>}
        </span>
        <span className="project-row-line">{project.tagline}</span>
      </button>
    </li>
  );
};

// All of them side by side.
const overview = {
  name: "My projects",
  title: "Three apps, plus chatbots and AI agents.",
  left: (
    <p className="mt-4">
      The apps are for the web, the desktop and phones. I built each one on my
      own with AI-{"\u2060"}driven development. AI Agents covers chatbots, agents
      and RAG. Pick one here or on the board to open it.
    </p>
  ),
  right: (
    <ul className="project-rows">
      {projects.map((project) => (
        <ProjectRow key={project.id} project={project} />
      ))}
    </ul>
  ),
};

// One of them, opened.
const detail = (project, next, onOpen) => ({
  name: project.name,
  title: project.tagline,
  top: (
    <nav aria-label="Projects" className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-line max-[359px]:px-4!" onClick={() => visit("projects")}>
        <ArrowLeft size={18} aria-hidden="true" />
        All projects
      </button>
      <button
        type="button"
        className="btn btn-line max-[359px]:px-4!"
        onClick={() => visitProject(next.id)}
        aria-label={`Next project: ${next.name}`}
      >
        Next
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </nav>
  ),
  left: (
    <>
      <p className="mt-3 font-semibold">
        {kindOf(project)}
      </p>
      <p className="mt-4">{project.summary}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn btn-solid" onClick={onOpen}>
          See how it works
        </button>
      </div>
    </>
  ),
  right: (
    <>
      {project.kinds ? (
        <dl className="kinds">
          {project.kinds.map(({ name, detail }) => (
            <div key={name} className="mb-3">
              <dt className="text-xl leading-tight font-extrabold">{name}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <dl className="facts">
          {project.facts.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt>{label}</dt>
              <dd className="text-2xl leading-tight font-extrabold tracking-tight">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {project.role && (
        <>
          <h3 className="mt-6 font-bold">My role</h3>
          <p>{project.role}</p>
        </>
      )}
      <h3 className="mt-4 font-bold">Built with</h3>
      <p>{project.tech.join(", ")}</p>
    </>
  ),
});

export const ProjectsStop = ({ onOpen }) => {
  const opened = useProject();
  const index = projects.findIndex(({ id }) => id === opened);
  const title = useRef(null);
  const shown = useRef(opened);

  // The button that was pressed is gone after a switch, so focus moves to the new title.
  useEffect(() => {
    if (shown.current === opened) return;
    shown.current = opened;
    title.current.focus({ preventScroll: true });
  }, [opened]);

  useEffect(() => {
    if (!opened) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        visit("projects");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened]);

  const view =
    index < 0
      ? overview
      : detail(projects[index], projects[(index + 1) % projects.length], () =>
          onOpen(index),
        );
  return <Stop id="projects" view={opened ?? "all"} titleRef={title} {...view} />;
};
