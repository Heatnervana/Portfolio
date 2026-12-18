import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { lockScroll } from "../library/motion";
import { ProjectArt } from "./ProjectArt";

const Missing = ({ children }) => (
  <span className="inline-block rounded-md border-2 border-dashed border-current px-3 py-1.5 text-[0.95rem]">
    {children}
  </span>
);

export const ProjectPanel = ({ project, index, onClose }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!project) return undefined;
    ref.current.showModal();
    lockScroll(true);
    return () => lockScroll(false);
  }, [project]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      aria-labelledby="project-panel-title"
      data-lenis-prevent
      className="panel overflow-y-auto bg-paper text-ink"
    >
      {project && (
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
              onClick={() => ref.current.close()}
              aria-label="Close project"
              className="btn btn-ink w-12 flex-none !px-0"
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <div className="notch mt-8 aspect-[16/10] overflow-hidden">
            <ProjectArt project={project} index={index} wide />
          </div>
          <p className="face-regular mt-8 text-[clamp(1.6rem,3vw,2.25rem)] leading-tight">
            {project.tagline}
          </p>
          <p className="mt-4 text-lg">
            {project.summary ?? <Missing>Summary not added</Missing>}
          </p>
          {project.facts.length > 0 && (
            <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-ink/20 py-5">
              {project.facts.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="text-[0.95rem] leading-snug">{label}</dt>
                  <dd className="text-[clamp(1.15rem,2.4vw,1.6rem)] leading-tight font-bold">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {project.kinds && (
            <dl className="mt-8 grid gap-4 border-y border-ink/20 py-5">
              {project.kinds.map(({ name, detail }) => (
                <div key={name}>
                  <dt className="text-xl leading-tight font-bold">{name}</dt>
                  <dd className="mt-1">{detail}</dd>
                </div>
              ))}
            </dl>
          )}
          <h4 className="mt-8 font-bold">How it works</h4>
          {project.steps.length > 0 ? (
            <ol className="mt-3 list-decimal space-y-2 pl-5 marker:font-bold marker:text-accent">
              {project.steps.map((step) => (
                <li key={step} className="pl-2">
                  {step}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2">
              <Missing>Steps not added</Missing>
            </p>
          )}
          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="font-bold">My role</dt>
              <dd className="mt-2">
                {project.role ?? <Missing>Role not added</Missing>}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Built with</dt>
              <dd className="mt-2">
                {project.tech.length ? (
                  project.tech.join(", ")
                ) : (
                  <Missing>Tech not added</Missing>
                )}
              </dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            {project.liveUrl ? (
              <a
                className="btn btn-accent"
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open live site
              </a>
            ) : (
              <Missing>Live link not added</Missing>
            )}
            {project.codeUrl ? (
              <a
                className="btn btn-ink"
                href={project.codeUrl}
                target="_blank"
                rel="noreferrer"
              >
                View code
              </a>
            ) : (
              <Missing>Code link not added</Missing>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};
