import { Download } from "lucide-react";
import { profile } from "../data/site";

export const CvButton = ({ className = "btn-solid" }) =>
  profile.cv ? (
    <a href={profile.cv} download className={`btn ${className}`}>
      <Download size={18} aria-hidden="true" />
      Download CV
    </a>
  ) : (
    <span className="btn btn-missing">CV not added</span>
  );
