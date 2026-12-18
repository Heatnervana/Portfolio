import { socials } from "../data/site";

export const SocialLinks = ({ className = "" }) => (
  <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
    {socials.map(({ name, url }) => (
      <li key={name}>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-block py-1 font-semibold underline decoration-2 underline-offset-4 hover:no-underline"
          >
            {name}
          </a>
        ) : (
          <span className="inline-block py-1">{name}: link not added</span>
        )}
      </li>
    ))}
  </ul>
);
