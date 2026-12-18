import { profile, socials } from "../data/site";
import { scrollToStop } from "../library/motion";
import { CvButton } from "./CvButton";

const github = socials.find(({ name, url }) => name === "GitHub" && url);

export const TopBar = () => (
  <header className="top-bar">
    <a
      href="#hero"
      onClick={(event) => {
        event.preventDefault();
        scrollToStop("hero");
      }}
      className="text-xl leading-none"
      aria-label={`${profile.firstName} ${profile.middleName} ${profile.lastName}, back to start`}
    >
      <span className="face-regular whitespace-nowrap max-sm:block">
        {profile.firstName} {profile.middleName}
      </span>{" "}
      <span className="face-bold">{profile.lastName}</span>
    </a>
    <div className="flex items-center gap-5">
      {github && (
        <a
          // On small phones the link makes way for the CV button, when there is one.
          className={`link ${profile.cv ? "max-[25rem]:!hidden" : ""}`}
          href={github.url} target="_blank" rel="noreferrer">
          GitHub
        </a>
      )}
      <CvButton className="btn-solid" />
    </div>
  </header>
);
