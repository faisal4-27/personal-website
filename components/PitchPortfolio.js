"use client";

import { useEffect, useRef, useState } from "react";
import { STATIONS } from "@/components/stadium/createStadium";

const STATION_INDEX = Object.fromEntries(STATIONS.map((s, i) => [s.id, i]));
const LAST = STATIONS.length - 1;

// Each nav item jumps to the first station of its part of the page.
const NAV = [
  { id: "about", label: "About", station: "about" },
  { id: "experience", label: "Experience", short: "Work", station: "experience" },
  { id: "projects", label: "Projects", station: "project-quickkicks" },
  { id: "skills", label: "Skills", station: "skills" },
  { id: "contact", label: "Contact", station: "contact" },
];

const experience = [
  {
    dates: "Sep 2026 — Present",
    title: "AI Software Developer",
    body: "Building an LLM-powered policy wizard that drafts client policies up to 90% faster, plus an Evidence Centre, auditor workflow, and dashboards in TypeScript, React, Node.js, and PostgreSQL.",
  },
  {
    dates: "Jan — Apr 2026",
    title: "AI Software Developer",
    body: "Shipped MFA, a risk register, a compliance calendar, and a multi-framework dashboard, which cut consultants' manual work by up to 50%. Designed 25+ REST endpoints.",
  },
];

// One teammate per project; `station` ties each to its player on the pitch.
const projects = [
  {
    station: "project-quickkicks",
    name: "QuickKicks",
    tag: "Real-time fantasy soccer",
    stack: "React · Fastify · Socket.IO · Redis",
    href: "https://github.com/faisal4-27/QuickKicks",
  },
  {
    station: "project-route-runner",
    name: "Route Runner",
    tag: "Loop routes for any distance",
    stack: "Python · FastAPI · asyncio · Leaflet",
    href: "https://routerunner-eight.vercel.app/",
  },
  {
    station: "project-coven",
    name: "Coven",
    tag: "1st place, UofTHacks advanced track",
    stack: "TypeScript · React · OCR · Vitest",
    href: "https://coven-henna.vercel.app/",
  },
  {
    station: "project-pearson",
    name: "Pearson Taxi AI",
    tag: "Won the Industry 4.0 Case Competition",
    stack: "Python · CNN · NumPy · GeoPandas",
    href: "https://docs.google.com/presentation/d/1A1gTbfGwMS-E203qXgA4SD2rx6PAZGAHAeFz2e8MhT8/edit?usp=sharing",
    linkLabel: "View slides",
  },
];

const skills = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "SQL"] },
  { group: "Frameworks", items: ["React", "Node.js", "Express", "Fastify", "FastAPI", "Socket.IO"] },
  { group: "Tools", items: ["PostgreSQL", "Redis", "Docker", "AWS", "Figma"] },
];

// Shortcuts in the top bar, beside the résumé, for visitors who want to get in
// touch without playing through to the big screen.
const QUICK_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/faisal4-27",
    external: true,
    icon: (
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/faisal-abuosbeh/",
    external: true,
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: "Email",
    href: "mailto:faisal.abuosbeh@uwaterloo.ca",
    external: false,
    icon: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 6-10 7L2 6" />
      </>
    ),
  },
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// The nav item covering a station: the last item whose section starts at or before it.
function navIndexFor(station) {
  let nav = -1;
  NAV.forEach((item, i) => {
    if (STATION_INDEX[item.station] <= station) nav = i;
  });
  return nav;
}

// CSS transform that maps an element's w x h box onto a screen-space quad
// (corners TL, TR, BR, BL), so page content sits in perspective on a 3D surface.
function quadTransform(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(det) < 1e-9) return null;
  const g = (sx * dy2 - dx2 * sy) / det;
  const k = (dx1 * sy - sx * dy1) / det;
  const a = (x1 - x0 + g * x1) / w;
  const b = (x3 - x0 + k * x3) / h;
  const d = (y1 - y0 + g * y1) / w;
  const e = (y3 - y0 + k * y3) / h;
  return `matrix3d(${a},${d},0,${g / w},${b},${e},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}

function show(el, presence) {
  el.style.opacity = presence;
  el.style.visibility = presence > 0.01 ? "visible" : "hidden";
  el.style.pointerEvents = presence > 0.6 ? "auto" : "none";
}

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="sd-arrow">
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

// A broadcast-style graphic attached to one player on the pitch.
function PlayerTag({ station, kicker, name, register, className = "", children }) {
  const index = STATION_INDEX[station];
  const { side, number } = STATIONS[index];
  return (
    <article ref={(el) => register(index, el)} className={`sd-tag sd-tag-${side} ${className}`}>
      <header className="sd-tag-head">
        <span className="sd-tag-number">{number}</span>
        <div>
          <span className="sd-tag-kicker">{kicker}</span>
          <h2>{name}</h2>
        </div>
      </header>
      <div className="sd-tag-body">{children}</div>
    </article>
  );
}

export default function PitchPortfolio() {
  const canvasRef = useRef(null);
  const stadiumRef = useRef(null);
  const tagEls = useRef([]);
  const screenEl = useRef(null);
  const cutEl = useRef(null);
  const stationRef = useRef(0);
  const navLockRef = useRef(null);
  const [active, setActive] = useState(-1);
  const [activeStation, setActiveStation] = useState(0);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [menuLeft, setMenuLeft] = useState(0);
  const headerRef = useRef(null);
  const projectsBtnRef = useRef(null);
  const projectsMenuRef = useRef(null);
  const [minute, setMinute] = useState(0);
  const [scored, setScored] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const registerTag = (index, el) => {
    tagEls.current[index] = el;
  };

  useEffect(() => {
    let disposed = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Wait for Anton so the in-scene ad boards and shirt numbers use it.
    const fontsReady = document.fonts
      ? Promise.race([document.fonts.load('700 80px "Anton"'), new Promise((r) => setTimeout(r, 1500))])
      : Promise.resolve();

    // Pin each player's info beside them, and map the contact details onto the
    // big screen. Runs once per rendered frame.
    function applyFrame(frame) {
      const { width: W, height: H, mobile, stations } = frame;
      stations.forEach((st, i) => {
        const el = tagEls.current[i];
        if (!el) return;
        const presence = st.visible ? st.presence : 0;
        show(el, presence);
        if (presence <= 0) return;
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        let left;
        let top;
        if (mobile) {
          // Below the player, who the camera keeps in the top half of the screen.
          left = (W - w) / 2;
          // Never under the top bar, which is two rows tall on phones.
          const barBottom = headerRef.current?.getBoundingClientRect().bottom ?? 72;
          top = clamp(st.feetY + 12, barBottom + 12, H - h - 12);
        } else {
          const gap = 84;
          // Kept on screen while it fades out as the camera swings away.
          left = clamp(STATIONS[i].side === "left" ? st.x - gap - w : st.x + gap, 16, W - w - 16);
          top = clamp(st.chestY - h * 0.4, 96, H - h - 20);
          el.style.setProperty("--tether-y", `${clamp(st.chestY - top, 28, h - 28)}px`);
        }
        el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      });
      const el = screenEl.current;
      const quad = frame.screen;
      if (el) {
        const transform = quad.visible && quad.presence > 0 ? quadTransform(el.offsetWidth, el.offsetHeight, quad.corners) : null;
        show(el, transform ? quad.presence : 0);
        if (transform) el.style.transform = transform;
      }
    }

    Promise.all([import("@/components/stadium/createStadium"), fontsReady])
      .then(([{ createStadium }]) => {
        if (disposed || !canvasRef.current) return;
        stadiumRef.current = createStadium(canvasRef.current, {
          reducedMotion,
          onGoalChange: setScored,
          onFrame: applyFrame,
          onCut: () => {
            const el = cutEl.current;
            if (!el) return;
            // Restart the dip even if one is already playing.
            el.classList.remove("is-cutting");
            void el.offsetWidth;
            el.classList.add("is-cutting");
          },
        });
        onScroll();
      })
      .catch(() => setWebglFailed(true));

    const stops = Array.from(document.querySelectorAll("[data-station]"));

    // Each station's section maps to one step of the match: the ball reaches that
    // player at the section's top and is passed on through the section. The final
    // stretch, after #9's section top, is his shot.
    function onScroll() {
      const y = window.scrollY;
      const tops = stops.map((s) => s.offsetTop);
      const end = document.documentElement.scrollHeight - window.innerHeight;
      let index = 0;
      while (index < tops.length - 1 && y >= tops[index + 1]) index += 1;
      const next = index < tops.length - 1 ? tops[index + 1] : end;
      const frac = next > tops[index] ? clamp((y - tops[index]) / (next - tops[index]), 0, 1) : 0;
      const progress = index + frac;
      stadiumRef.current?.setProgress(progress, progress);
      const station = Math.min(LAST, Math.round(progress));
      stationRef.current = station;
      setMinute(Math.round((progress / (LAST + 1)) * 90));
      const lock = navLockRef.current;
      if (lock) {
        if (Math.abs(progress - lock.settle) > 0.02 && performance.now() < lock.until) return;
        navLockRef.current = null;
      }
      setActiveStation(station);
      setActive(navIndexFor(station));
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

  // Close the projects menu on an outside click or Escape.
  useEffect(() => {
    if (!projectsOpen) return undefined;
    function onPointer(e) {
      if (projectsMenuRef.current?.contains(e.target) || projectsBtnRef.current?.contains(e.target)) return;
      setProjectsOpen(false);
    }
    function onKey(e) {
      if (e.key !== "Escape") return;
      setProjectsOpen(false);
      projectsBtnRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [projectsOpen]);

  function toggleProjects() {
    if (!projectsOpen && headerRef.current && projectsBtnRef.current) {
      // The menu lives outside the scrollable <nav>, so line it up under the button.
      const header = headerRef.current.getBoundingClientRect();
      const btn = projectsBtnRef.current.getBoundingClientRect();
      setMenuLeft(btn.left - header.left);
    }
    setProjectsOpen((open) => !open);
  }

  // After a click, highlight the destination straight away and hold it there
  // while the page smooth-scrolls, instead of lighting up every section passed
  // on the way. Released once the scroll lands (or after a few seconds).
  function lockNav(station, settle) {
    navLockRef.current = { settle, until: performance.now() + 3500 };
    setActive(navIndexFor(station));
    setActiveStation(station);
  }

  // `id` is a nav item id or a station id (each project's section uses its station id).
  function goTo(event, id) {
    event.preventDefault();
    setProjectsOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const item = NAV.find((n) => n.id === id);
    const target = item ? STATION_INDEX[item.station] : STATION_INDEX[id] ?? 0;
    const final = target === LAST;
    const stadium = stadiumRef.current;
    const from = stationRef.current;
    history.replaceState(null, "", `#${id}`);
    lockNav(target, final ? LAST + 1 : target);

    // Leaving the goal celebration: dip to black and pick the play up at the new
    // section with the ball already there, rather than rewinding the celebration.
    if (!final && stadium?.celebrating()) {
      stadium.cut(() => {
        stadium.jumpTo(target);
        document.getElementById(id)?.scrollIntoView({ behavior: "auto" });
      });
      return;
    }

    const behavior = reduced ? "auto" : "smooth";
    if (final) {
      // Contact: the ball goes to #9 (a long ball if needed), he takes a touch,
      // shoots at a watchable pace, celebrates, and the big screen lights up.
      if (!reduced && from < LAST) stadium?.finish(from, LAST + 1);
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
      return;
    }
    if (!reduced && stadium) {
      // One section ahead (e.g. Kick off): the next pass, played in real time.
      // Anywhere else, including one back: a long ball straight there.
      if (target === from + 1) stadium.nextPass(target);
      else if (target !== from) stadium.longPass(from, target);
    }
    document.getElementById(id)?.scrollIntoView({ behavior });
  }

  return (
    <div className={`stadium${webglFailed ? " stadium-fallback" : " is-3d"}`}>
      <canvas ref={canvasRef} className="stadium-canvas" aria-hidden="true" />
      <div ref={cutEl} className="sd-cut" aria-hidden="true" />

      <header ref={headerRef} className="sd-nav">
        <a className="sd-brand" href="#kickoff" onClick={(e) => goTo(e, "kickoff")}>
          FA<span>10</span>
        </a>
        <nav aria-label="Jump to a section">
          {NAV.map((item, i) =>
            item.id === "projects" ? (
              <button
                key={item.id}
                ref={projectsBtnRef}
                type="button"
                className={`sd-nav-toggle${active === i ? " is-active" : ""}${projectsOpen ? " is-open" : ""}`}
                aria-expanded={projectsOpen}
                aria-controls="sd-projects-menu"
                onClick={toggleProjects}
              >
                {item.label}
                <svg viewBox="0 0 12 12" aria-hidden="true" className="sd-caret">
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </button>
            ) : (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => goTo(e, item.id)}
                className={active === i ? "is-active" : undefined}
                aria-current={active === i ? "true" : undefined}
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
            )
          )}
        </nav>
        {projectsOpen && (
          <ul
            id="sd-projects-menu"
            ref={projectsMenuRef}
            className="sd-menu"
            style={{ "--menu-left": `${menuLeft}px` }}
          >
            {projects.map((project) => {
              const current = STATION_INDEX[project.station] === activeStation;
              return (
                <li key={project.station}>
                  <a
                    href={`#${project.station}`}
                    onClick={(e) => goTo(e, project.station)}
                    className={current ? "is-active" : undefined}
                    aria-current={current ? "true" : undefined}
                  >
                    <span className="sd-menu-number">{STATIONS[STATION_INDEX[project.station]].number}</span>
                    <span>
                      <strong>{project.name}</strong>
                      <small>{project.tag}</small>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
        <div className="sd-quick">
          {QUICK_LINKS.map((link) => (
            <a
              key={link.label}
              className="sd-quick-link"
              href={link.href}
              aria-label={link.label}
              title={link.label}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">{link.icon}</svg>
            </a>
          ))}
        </div>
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
        <section id="kickoff" data-station="kickoff" className="sd-section sd-hero">
          <p className="sd-pill"><i /> Systems Design Engineering · University of Waterloo</p>
          <h1 className="sd-title">
            <span>Faisal</span>
            <span>Abuosbeh</span>
          </h1>
          <a className="sd-button sd-kickoff" href="#about" onClick={(e) => goTo(e, "about")}>
            Kick off <Arrow />
          </a>
        </section>

        <section id="about" data-station="about" className="sd-stop">
          <PlayerTag station="about" kicker="Player profile" name="Faisal Abuosbeh" register={registerTag}>
            <p>Student at the University of Waterloo, focused on software engineering and AI.</p>
            <dl className="sd-stats">
              <div><dt>Club</dt><dd>UWaterloo</dd></div>
              <div><dt>Position</dt><dd>Systems Design Engineering</dd></div>
            </dl>
          </PlayerTag>
        </section>

        <section id="experience" data-station="experience" className="sd-stop">
          <PlayerTag station="experience" kicker="Experience" name="Cyntry" register={registerTag} className="sd-tag-wide">
            <div className="sd-club">
              <img src="/Cyntry_Logo_Transparency%20Colour_Vertical.png" alt="Cyntry logo" />
              <p>Mississauga, ON · GRC SaaS</p>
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
          </PlayerTag>
        </section>

        <div id="projects">
          {projects.map((project) => (
            <section key={project.station} id={project.station} data-station={project.station} className="sd-stop">
              <PlayerTag station={project.station} kicker="Project" name={project.name} register={registerTag}>
                <p>{project.tag}</p>
                <p className="sd-stack">{project.stack}</p>
                {project.href && (
                  <a className="sd-link" href={project.href} target="_blank" rel="noopener noreferrer">
                    {project.linkLabel ?? "View project"} <Arrow />
                  </a>
                )}
              </PlayerTag>
            </section>
          ))}
        </div>

        <section id="skills" data-station="skills" className="sd-stop">
          <PlayerTag station="skills" kicker="Player stats" name="Skills" register={registerTag} className="sd-tag-compact">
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
          </PlayerTag>
        </section>

        <section id="contact" data-station="contact" className="sd-stop sd-stop-final">
          <div ref={screenEl} className="sd-screen">
            <span className="sd-screen-kicker">Full time · FAI 1–0 OPP</span>
            <h2>Get in touch.</h2>
            <a className="sd-button" href="mailto:faisal.abuosbeh@uwaterloo.ca">
              faisal.abuosbeh@uwaterloo.ca <Arrow />
            </a>
            <div className="sd-socials">
              <a href="https://github.com/faisal4-27" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/faisal-abuosbeh/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="/faisal_abuosbeh_resume.pdf" target="_blank" rel="noopener noreferrer">Résumé</a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
