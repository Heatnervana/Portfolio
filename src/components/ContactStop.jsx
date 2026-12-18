import { ArrowUp } from "lucide-react";
import { profile } from "../data/site";
import { scrollToStop } from "../library/motion";
import { ContactForm } from "./ContactForm";
import { SocialLinks } from "./SocialLinks";
import { Stop } from "./Stop";

export const ContactStop = () => (
  <Stop
    id="contact"
    name="Contact"
    title="Let's build something."
    left={
      <>
        <p className="mt-4 text-lg">
          Available for full-time roles, freelance, and collaborations.
        </p>
        {profile.email && (
          <p className="mt-4">
            <a className="link break-all" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </p>
        )}
        <SocialLinks className={profile.email ? "mt-1" : "mt-4"} />
        <button
          type="button"
          className="btn btn-line mt-6"
          onClick={() => scrollToStop("hero")}
        >
          <ArrowUp size={18} aria-hidden="true" />
          Back to start
        </button>
      </>
    }
    right={<ContactForm />}
  />
);
