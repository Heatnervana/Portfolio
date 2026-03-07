import { useEffect, useRef, useState } from "react";

const skills = [
  "JavaScript",
  "React",
  "Node.js",
  "Python",
  "IT Support",
  "Networking",
  "Linux",
  "SQL",
  "AI / ML",
  "REST APIs",
  "Git",
  "Troubleshooting",
];

const stats = [
  { value: "2025", label: "Graduate" },
  { value: "IT", label: "Specialist" },
  { value: "AI", label: "Explorer" },
];

function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
}

export const AboutMe = () => {
  const [sectionRef, inView] = useInView(0.15);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;1,300&display=swap');

        #about { font-family: 'Syne', sans-serif; }
        .about-mono { font-family: 'DM Mono', monospace; }

        .reveal {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.7s cubic-bezier(.22,1,.36,1),
                      transform 0.7s cubic-bezier(.22,1,.36,1);
        }
        .reveal.visible { opacity: 1; transform: translateY(0); }
        .reveal-d1 { transition-delay: 0.05s; }
        .reveal-d2 { transition-delay: 0.15s; }
        .reveal-d3 { transition-delay: 0.25s; }
        .reveal-d4 { transition-delay: 0.35s; }
        .reveal-d5 { transition-delay: 0.45s; }

        /* Grid background — adapts via .dark on <html> */
        #about .about-grid {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image:
            linear-gradient(rgba(37,99,235,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(37,99,235,0.06) 1px, transparent 1px);
          background-size: 40px 40px;
        }
        .dark #about .about-grid {
          background-image:
            linear-gradient(rgba(96,165,250,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96,165,250,0.05) 1px, transparent 1px);
        }

        /* Stat left-border accent */
        .stat-block {
          position: relative;
          padding-left: 1.1rem;
        }
        .stat-block::before {
          content: '';
          position: absolute;
          left: 0; top: 4px; bottom: 4px;
          width: 2px;
          background: linear-gradient(to bottom, #3b82f6, transparent);
        }

        /* Dashed card */
        .about-card {
          border-radius: 2px;
          padding: 1.75rem;
          border: 1px dashed rgba(156,163,175,0.4);
          background: rgba(249,250,251,0.6);
          transition: border-color 0.3s, background 0.3s;
        }
        .about-card:hover {
          border-color: rgba(59,130,246,0.4);
          background: rgba(239,246,255,0.5);
        }
        .dark .about-card {
          border-color: rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.03);
        }
        .dark .about-card:hover {
          border-color: rgba(96,165,250,0.35);
          background: rgba(96,165,250,0.05);
        }

        /* Skill tag */
        .skill-tag {
          font-family: 'DM Mono', monospace;
          font-size: 0.72rem;
          letter-spacing: 0.03em;
          padding: 5px 12px;
          border-radius: 2px;
          border: 1px solid rgba(156,163,175,0.35);
          color: rgba(107,114,128,1);
          transition: border-color 0.25s, color 0.25s, background 0.25s;
          cursor: default;
        }
        .skill-tag:hover {
          border-color: rgba(59,130,246,0.6);
          color: rgba(37,99,235,1);
          background: rgba(239,246,255,0.6);
        }
        .dark .skill-tag {
          border-color: rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.45);
        }
        .dark .skill-tag:hover {
          border-color: rgba(96,165,250,0.55);
          color: rgba(96,165,250,1);
          background: rgba(96,165,250,0.07);
        }

        /* Section label */
        .about-label {
          font-family: 'DM Mono', monospace;
          font-size: 0.7rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #2563eb;
        }
        .dark .about-label { color: #60a5fa; }

        /* Heading */
        .about-heading { color: #111827; }
        .dark .about-heading { color: #ffffff; }

        /* Body text */
        .about-body { color: #6b7280; }
        .dark .about-body { color: rgba(255,255,255,0.5); }

        /* Sub text */
        .about-sub { color: #9ca3af; }
        .dark .about-sub { color: rgba(255,255,255,0.35); }

        /* Stat value */
        .about-stat-val { color: #111827; }
        .dark .about-stat-val { color: #ffffff; }

        /* Horizontal rule */
        .about-rule {
          height: 1px;
          background: linear-gradient(to right, rgba(59,130,246,0.4), transparent);
        }
        .dark .about-rule {
          background: linear-gradient(to right, rgba(96,165,250,0.5), transparent);
        }

        /* Primary CTA */
        .cta-primary {
          display: inline-block;
          text-decoration: none;
          background: #2563eb;
          color: #fff !important;
          padding: 11px 26px;
          font-family: 'Syne', sans-serif;
          font-size: 0.8rem;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          font-weight: 700;
          border-radius: 2px;
          transition: background 0.25s;
        }
        .cta-primary:hover { background: #1d4ed8; }

        /* Secondary CTA */
        .cta-secondary {
          display: inline-block;
          text-decoration: none;
          padding: 11px 26px;
          font-family: 'Syne', sans-serif;
          font-size: 0.8rem;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          font-weight: 700;
          border-radius: 2px;
          border: 1px solid rgba(156,163,175,0.5);
          color: #4b5563;
          transition: border-color 0.25s, color 0.25s;
        }
        .cta-secondary:hover {
          border-color: rgba(37,99,235,0.6);
          color: #2563eb;
        }
        .dark .cta-secondary {
          border-color: rgba(255,255,255,0.18);
          color: rgba(255,255,255,0.65);
        }
        .dark .cta-secondary:hover {
          border-color: rgba(96,165,250,0.55);
          color: #60a5fa;
        }

        /* Status dot */
        .pulse-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: #4ade80;
          box-shadow: 0 0 6px #4ade80;
          flex-shrink: 0;
        }
      `}</style>

      <section
        id="about"
        ref={sectionRef}
        className="relative py-28 px-4 overflow-hidden"
      >
        <div className="about-grid" />

        {/* top rule */}
        <div className="container mx-auto max-w-5xl mb-16">
          <div className="about-rule" />
        </div>

        <div className="container mx-auto max-w-5xl">
          {/* ── HEADER ROW ── */}
          <div
            className={`flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 reveal reveal-d1 ${inView ? "visible" : ""}`}
          >
            <div>
              <p className="about-label mb-3">// about me</p>
              <h2 className="about-heading text-4xl md:text-5xl font-extrabold leading-none tracking-tight">
                Building with
                <br />
                <span style={{ color: "#3b82f6" }}>curiosity</span> &amp; code.
              </h2>
            </div>

            <div className="flex gap-10">
              {stats.map((s) => (
                <div key={s.label} className="stat-block">
                  <p className={`about-stat-val text-2xl font-bold`}>
                    {s.value}
                  </p>
                  <p className="about-mono about-sub text-xs mt-0.5">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ── MAIN GRID ── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* BIO CARD */}
            <div
              className={`lg:col-span-3 about-card reveal reveal-d2 ${inView ? "visible" : ""}`}
            >
              <p className="about-label mb-5">Background</p>
              <h3 className="about-heading text-xl font-semibold mb-4 leading-snug">
                Passionate Web Developer &amp; IT Support Specialist
              </h3>
              <p className="about-body text-sm leading-relaxed mb-4">
                Fresh Computer Engineering graduate with a drive to build
                meaningful tech experiences. I bridge the gap between hands-on
                IT support and modern web development — comfortable debugging a
                network issue one moment and architecting a React app the next.
              </p>
              <p className="about-body text-sm leading-relaxed">
                Currently exploring the frontiers of AI and how emerging
                technologies are reshaping every corner of the tech industry.
                Always learning, always building.
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                <a href="#contact" className="cta-primary">
                  Get in Touch
                </a>
                <a href="/cv.pdf" download className="cta-secondary">
                  Download CV
                </a>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* FOCUS CARD */}
              <div
                className={`about-card reveal reveal-d3 ${inView ? "visible" : ""}`}
              >
                <p className="about-label mb-4">Current Focus</p>
                <ul className="space-y-3">
                  {[
                    "AI & Machine Learning fundamentals",
                    "Full-stack web development",
                    "IT systems & infrastructure",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="text-blue-500 text-xs mt-1 shrink-0">
                        ⬡
                      </span>
                      <span className="about-body text-sm leading-snug">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* STATUS CARD */}
              <div
                className={`about-card reveal reveal-d4 ${inView ? "visible" : ""}`}
              >
                <p className="about-label mb-3">Status</p>
                <div className="flex items-center gap-2 mb-2">
                  <span className="pulse-dot" />
                  <span className="about-heading text-sm font-semibold">
                    Open to Opportunities
                  </span>
                </div>
                <p className="about-mono about-sub text-xs leading-relaxed">
                  Available for full-time roles,
                  <br />
                  freelance, and collaborations.
                </p>
              </div>
            </div>
          </div>

          {/* ── SKILLS ROW ── */}
          <div
            className={`mt-6 about-card reveal reveal-d5 ${inView ? "visible" : ""}`}
          >
            <p className="about-label mb-4">Skills &amp; Technologies</p>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span key={skill} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* bottom rule */}
        <div className="container mx-auto max-w-5xl mt-16">
          <div className="about-rule" />
        </div>
      </section>
    </>
  );
};
