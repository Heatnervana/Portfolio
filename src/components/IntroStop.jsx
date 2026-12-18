import { ArrowDown, Cpu } from "lucide-react";
import { aiTools, profile, statement } from "../data/site";
import { setTools, useToolsOpen, visit } from "../library/journey";
import { Stop } from "./Stop";

export const IntroStop = () => {
  const open = useToolsOpen();
  return (
    <Stop
      id="hero"
      level="h1"
      name={`${profile.firstName} ${profile.middleName} ${profile.lastName}`}
      title={
        <button
          type="button"
          className="role"
          aria-expanded={open}
          onClick={() => setTools(!open)}
        >
          {profile.role}
        </button>
      }
      left={
        <>
          <p className="mt-4 text-lg">{statement}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => visit("projects")}
            >
              See my projects
              <ArrowDown size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-line"
              aria-expanded={open}
              onClick={() => setTools(!open)}
            >
              <Cpu size={18} aria-hidden="true" />
              {open ? "Hide my AI tools" : "Show my AI tools"}
            </button>
          </div>
          <p className="mt-6 flex items-center gap-3 font-semibold">
            <span className="status-dot" aria-hidden="true" />
            Open to opportunities
          </p>
        </>
      }
      right={
        <div aria-live="polite">
          {open && (
            <>
              <h2 className="font-bold">I build with</h2>
              <ul className="tools-list mt-2">
                {aiTools.map(({ name, color }) => (
                  <li key={name}>
                    <span
                      aria-hidden="true"
                      className="size-3.5 rounded-[3px] border-2 border-white"
                      style={{ background: color }}
                    />
                    {name}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      }
    />
  );
};
