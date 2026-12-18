import { Link } from "react-router-dom";

export const NotFound = () => (
  <main className="grid min-h-svh content-center justify-items-start gap-8 px-gutter">
    <h1 className="display">
      <span className="face-regular block">Page</span>
      <span className="face-bold block">not found</span>
    </h1>
    <Link to="/" className="btn btn-solid">
      Back to the portfolio
    </Link>
  </main>
);
