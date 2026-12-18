import { Download } from "lucide-react";
import { profile } from "../data/site";

// Shows nothing until a CV file is named in src/data/site.js.
export const CvButton = ({ className = "btn-solid" }) =>
  profile.cv ? (
    <a href={profile.cv} download className={`btn ${className}`}>
      <Download size={18} aria-hidden="true" />
      Download CV
    </a>
  ) : null;
