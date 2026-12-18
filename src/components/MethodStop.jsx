import { bio, method, workflow } from "../data/site";
import { Stop } from "./Stop";

export const MethodStop = () => (
  <Stop
    id="about"
    name="How I build"
    title={"AI-\u2060driven development, in five steps."}
    left={
      <>
        <p className="mt-4">{method}</p>
        <p className="mt-4">{bio}</p>
      </>
    }
    right={
      <ol className="steps grid gap-3">
        {workflow.map(({ name, detail }, i) => (
          <li key={name}>
            <h3 className="text-xl leading-tight font-extrabold">
              {i + 1}. {name}
            </h3>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
    }
  />
);
