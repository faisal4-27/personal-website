"use client";

import { useEffect, useRef, useState } from "react";
import { STATIONS } from "@/components/stadium/createStadium";

const NAV = [
  { id: "kickoff", label: "Kickoff" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience", short: "Work" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

const experience = [
  {
    dates: "Sep 2026 — Present",
    title: "AI Software Developer",
    body: "Building a RAG pipeline that drafts client policies in minutes, plus an Evidence Centre and auditor review workflow in TypeScript, React, Node.js, and PostgreSQL.",
  },
  {
    dates: "Jan — Apr 2026",
    title: "AI Software Developer",
    body: "Shipped MFA, a risk register, a compliance calendar, and a multi-framework dashboard, which cut consultants' manual work by up to 50%. Designed 25+ REST endpoints.",
  },
];

const projects = [
  {
    name: "QuickKicks",
    tag: "Real-time fantasy soccer",
    stack: "React · Fastify · Socket.IO · Redis",
    href: "https://github.com/faisal4-27/QuickKicks",
    color: "red",
  },
  {
    name: "Route Runner",
    tag: "Loop routes for any distance",
    stack: "Python · FastAPI · asyncio · Leaflet",
    href: "https://routerunner-eight.vercel.app/",
    color: "yellow",
  },
  {
    name: "Coven",
    tag: "1st place, UofTHacks advanced track",
    stack: "TypeScript · React · OCR · Vitest",
    href: "https://coven-henna.vercel.app/",
    color: "blue",
  },
  {
    name: "Pearson Taxi AI",
    tag: "Won the Industry 4.0 Case Competition",
    stack: "Python · CNN · NumPy · GeoPandas",
    color: "cream",
  },
];

const skills = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "SQL"] },
  { group: "Frameworks", items: ["React", "Node.js", "Express", "Fastify", "FastAPI", "Socket.IO"] },
  { group: "Tools", items: ["PostgreSQL", "Redis", "Docker", "AWS", "RAG", "Figma"] },
];

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="sd-arrow">
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

function Card({ station, kicker, number, children, wide = false }) {
  const side = STATIONS.find((s) => s.id === station)?.side ?? "left";
  return (
    <div className={`sd-card sd-card-${side}${wide ? " sd-card-wide" : ""}`}>
      <div className="sd-kicker">
        <span className="sd-shirt">{number}</span>
        {kicker}
      </div>
      {children}
    </div>
  );
}

export default function PitchPortfolio() {
  const canvasRef = useRef(null);
  const stadiumRef = useRef(null);
  const [active, setActive] = useState(0);
  const [minute, setMinute] = useState(0);
  const [scored, setScored] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Wait for Anton so the in-scene ad boards and shirt numbers use it.
    const fontsReady = document.fonts
      ? Promise.race([document.fonts.load('700 80px "Anton"'), new Promise((r) => setTimeout(r, 1500))])
      : Promise.resolve();

    Promise.all([import("@/components/stadium/createStadium"), fontsReady])
      .then(([{ createStadium }]) => {
        if (disposed || !canvasRef.current) return;
        stadiumRef.current = createStadium(canvasRef.current, {
          reducedMotion,
          onGoalChange: setScored,
        });
        onScroll();
      })
      .catch(() => setWebglFailed(true));

    const sections = NAV.map(({ id }) => document.getElementById(id));

    // Each section top maps to one station. The camera holds at a station for
    // the first part of a section, then travels to the next one.
    function onScroll() {
      const y = window.scrollY;
      const tops = sections.map((s) => s.offsetTop);
      let index = 0;
      while (index < tops.length - 1 && y >= tops[index + 1]) index += 1;
      let progress = index;
      // The action clock (ball and kicks) runs through the whole section, so the kick
      // plays during the first stretch while the camera is still parked on the passer.
      let action = index;
      if (index < tops.length - 1) {
        const frac = (y - tops[index]) / (tops[index + 1] - tops[index]);
        const travel = Math.min(1, Math.max(0, (frac - 0.3) / 0.6));
        progress += travel * travel * (3 - 2 * travel);
        action += Math.min(1, Math.max(0, frac));
      }
      stadiumRef.current?.setProgress(progress, action);
      setActive(Math.round(progress));
      setMinute(Math.round((progress / (NAV.length - 1)) * 90));
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      disposed = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      stadiumRef.current?.dispose();
      stadiumRef.current = null;
    };
  }, []);

  function goTo(event, id) {
    event.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = NAV.findIndex((item) => item.id === id);
    if (!reduced && target >= 0 && Math.abs(target - active) > 1) {
      stadiumRef.current?.longPass(active, target);
    }
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  }

  return (
    <div className={`stadium${webglFailed ? " stadium-fallback" : ""}`}>
      <canvas ref={canvasRef} className="stadium-canvas" aria-hidden="true" />

      <header className="sd-nav">
        <a className="sd-brand" href="#kickoff" onClick={(e) => goTo(e, "kickoff")}>
          FA<span>10</span>
        </a>
        <nav aria-label="Jump to a section">
          {NAV.slice(1).map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => goTo(e, item.id)}
              className={active === i + 1 ? "is-active" : undefined}
              aria-current={active === i + 1 ? "true" : undefined}
            >
              {item.short ? (
                <>
                  <span className="sd-label-full">{item.label}</span>
                  <span className="sd-label-short">{item.short}</span>
                </>
              ) : (
                item.label
              )}
            </a>
          ))}
        </nav>
        <a className="sd-resume" href="/faisal_abuosbeh_resume.pdf" target="_blank" rel="noopener noreferrer">
          Résumé
        </a>
      </header>

      <div className={`sd-scoreboard${scored ? " is-goal" : ""}`} aria-hidden="true">
        <span className="sd-team sd-team-home">FAI</span>
        <strong>{scored ? 1 : 0}</strong>
        <span className="sd-dash">–</span>
        <strong>0</strong>
        <span className="sd-team">OPP</span>
        <span className="sd-minute">{minute}&apos;</span>
        <span className="sd-goal">Goal!</span>
      </div>

      <main className="sd-sections">
        <section id="kickoff" className="sd-section sd-hero">
          <p className="sd-pill"><i /> Systems Design Engineering · University of Waterloo</p>
          <h1 className="sd-title">
            <span>Faisal</span>
            <span>Abuosbeh</span>
          </h1>
          <p className="sd-lede">
            Software engineer in the making. I build things I actually want to exist, with a soft spot for AI and the beautiful game.
          </p>
          <a className="sd-button" href="#about" onClick={(e) => goTo(e, "about")}>
            Kick off <Arrow />
          </a>
          <p className="sd-hint">Scroll to follow the ball up the pitch</p>
        </section>

        <section id="about" className="sd-section">
          <Card station="about" number="10" kicker="Player profile">
            <h2>I build what I&apos;d <em>actually use.</em></h2>
            <p>
              I&apos;m a Systems Design Engineering student at the University of Waterloo with a strong interest in software engineering and AI. Everything I build starts as something I wanted to exist, not something to fill a portfolio.
            </p>
            <p>Off the pitch: soccer, running, movies, and time with friends and family.</p>
            <dl className="sd-stats">
              <div><dt>Club</dt><dd>UWaterloo</dd></div>
              <div><dt>Position</dt><dd>Full stack</dd></div>
              <div><dt>Specialty</dt><dd>AI + RAG</dd></div>
            </dl>
          </Card>
        </section>

        <section id="experience" className="sd-section">
          <Card station="experience" number="8" kicker="Career">
            <div className="sd-club">
              <img src="/Cyntry_Logo_Transparency%20Colour_Vertical.png" alt="Cyntry logo" />
              <div>
                <h2>Cyntry</h2>
                <p>Mississauga, ON · GRC SaaS</p>
              </div>
            </div>
            <ol className="sd-timeline">
              {experience.map((item) => (
                <li key={item.dates}>
                  <span className="sd-date">{item.dates}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        <section id="projects" className="sd-section">
          <Card station="projects" number="7" kicker="Highlight reel" wide>
            <h2>Plays I&apos;ve <em>made.</em></h2>
            <div className="sd-projects">
              {projects.map((project) => {
                const body = (
                  <>
                    <h3>{project.name}</h3>
                    <p>{project.tag}</p>
                    <small>{project.stack}</small>
                  </>
                );
                const className = `sd-project sd-project-${project.color}`;
                return project.href ? (
                  <a key={project.name} href={project.href} className={className} target="_blank" rel="noopener noreferrer">
                    {body}
                    <Arrow />
                  </a>
                ) : (
                  <div key={project.name} className={className}>{body}</div>
                );
              })}
            </div>
          </Card>
        </section>

        <section id="skills" className="sd-section">
          <Card station="skills" number="4" kicker="Formation">
            <h2>The <em>starting XI.</em></h2>
            <div className="sd-skills">
              {skills.map((row) => (
                <div key={row.group} className="sd-skill-row">
                  <span>{row.group}</span>
                  <ul>
                    {row.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            <p className="sd-education">
              <strong>University of Waterloo</strong> · B.A.Sc. Systems Design Engineering
            </p>
          </Card>
        </section>

        <section id="contact" className="sd-section">
          <Card station="contact" number="9" kicker="Final whistle">
            <h2>Let&apos;s make <em>the next play.</em></h2>
            <p>Open to internships, collaborations, and good ideas. My inbox is always open.</p>
            <a className="sd-button" href="mailto:faisal.abuosbeh@uwaterloo.ca">
              faisal.abuosbeh@uwaterloo.ca <Arrow />
            </a>
            <div className="sd-socials">
              <a href="https://github.com/faisal4-27" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/faisal-abuosbeh/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="/faisal_abuosbeh_resume.pdf" target="_blank" rel="noopener noreferrer">Résumé</a>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}
