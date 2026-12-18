import { socials } from "../data/site";

// Only the profiles that have a link are listed.
const linked = socials.filter(({ url }) => url);

export const SocialLinks = ({ className = "" }) =>
  linked.length > 0 && (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {linked.map(({ name, url }) => (
        <li key={name}>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-block py-1 font-semibold underline decoration-2 underline-offset-4 hover:no-underline"
          >
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
