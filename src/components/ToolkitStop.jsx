import { focusAreas, skills } from "../data/site";
import { Stop } from "./Stop";

const groups = [...new Set(skills.map(({ category }) => category))];

export const ToolkitStop = () => (
  <Stop
    id="skills"
    name="The toolkit"
    title="Coding agents, the web, and the systems underneath."
    left={
      <>
        <p className="mt-4">
          I use AI tools to build, web tools to ship, and IT skills to keep it
          running. The gold chips are the AI ones.
        </p>
        <h3 className="mt-6 font-bold">What I focus on</h3>
        <ul className="mt-1 grid gap-1">
          {focusAreas.map((area) => (
            <li key={area}>{area}</li>
          ))}
        </ul>
      </>
    }
    right={
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1 lg:gap-y-4">
        {groups.map((group) => (
          <div key={group}>
            <dt className="text-xl leading-tight font-extrabold">{group}</dt>
            <dd className="mt-1">
              {skills
                .filter(({ category }) => category === group)
                .map(({ name }) => name)
                .join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    }
  />
);
