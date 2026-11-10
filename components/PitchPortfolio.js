"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import headshot from "@/public/faisal_professional_headshot.jpg";

const projects = [
  {
    number: "01",
    name: "QuickKicks",
    role: "Fantasy soccer, in real time",
    description:
      "A multiplayer platform where friends draft players from a live fixture, make trades, use power-ups, and score the match together.",
    stack: "React · Fastify · Socket.IO · PostgreSQL",
    href: "https://github.com/faisal4-27/QuickKicks",
  },
  {
    number: "02",
    name: "Route Runner",
    role: "Routes built around you",
    description:
      "A full-stack running route generator that creates a loop from any starting point and target distance, then scores the best result.",
    stack: "Python · FastAPI · Leaflet · OSRM",
    href: "https://routerunner-eight.vercel.app/",
  },
  {
    number: "03",
    name: "Coven",
    role: "Plans for real student life",
    description:
      "An accessibility-first day planner for light sensitivity, burnout, tight budgets, and deadline pileups. Winner at UofTHacks.",
    stack: "TypeScript · React · OCR · Vitest",
    href: "https://coven-henna.vercel.app/",
  },
];

const stages = ["Kickoff", "The player", "Experience", "Projects", "Full time"];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11M11 5l5 5-5 5" />
    </svg>
  );
}

function Pitch() {
  return (
    <div className="pitch-world" aria-hidden="true">
      <div className="stadium-glow" />
      <div className="pitch-surface">
        <div className="pitch-outline" />
        <div className="halfway-line" />
        <div className="center-circle" />
        <div className="center-spot" />
        <div className="penalty-box penalty-box-top" />
        <div className="goal-box goal-box-top" />
        <div className="penalty-arc penalty-arc-top" />
        <div className="penalty-spot penalty-spot-top" />
        <div className="goal goal-top" />
        <div className="penalty-box penalty-box-bottom" />
        <div className="goal-box goal-box-bottom" />
        <div className="penalty-arc penalty-arc-bottom" />
        <div className="penalty-spot penalty-spot-bottom" />
        <div className="goal goal-bottom" />
        <span className="corner corner-tl" />
        <span className="corner corner-tr" />
        <span className="corner corner-bl" />
        <span className="corner corner-br" />
        <div className="match-ball">
          <span />
        </div>
      </div>
    </div>
  );
}

export default function PitchPortfolio() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("[data-pitch-section]"));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]) {
          setActiveStage(Number(visible[0].target.dataset.pitchSection));
        }
      },
      { rootMargin: "-35% 0px -35% 0px", threshold: [0, 0.25, 0.5] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pitch-portfolio" data-stage={activeStage}>
      <Pitch />

      <aside className="match-progress" aria-label="Page progress">
        <span className="progress-count">0{activeStage + 1}</span>
        <div className="progress-track">
          <span style={{ height: `${((activeStage + 1) / stages.length) * 100}%` }} />
        </div>
        <span className="progress-total">0{stages.length}</span>
      </aside>

      <div className="section-callout" aria-live="polite">
        <span>Field position</span>
        <strong>{stages[activeStage]}</strong>
      </div>

      <section
        className="pitch-section kickoff-section"
        id="kickoff"
        data-pitch-section="0"
      >
        <div className="match-chip"><span /> Available for the next fixture</div>
        <p className="eyebrow">Systems designer · Software builder · Football obsessive</p>
        <h1>
          Faisal
          <br />
          <em>Abuosbeh</em>
        </h1>
        <p className="hero-deck">
          I build digital products with the vision to see the whole field—and
          the technical range to make the play.
        </p>
        <a className="scroll-cue" href="#about">
          <span>Scroll to move up the pitch</span>
          <i><ArrowIcon /></i>
        </a>
      </section>

      <section
        className="pitch-section about-pitch-section"
        id="about"
        data-pitch-section="1"
      >
        <article className="pitch-card bio-card">
          <div className="card-kicker"><span>02</span> The player</div>
          <div className="bio-layout">
            <div>
              <h2>Creative vision.<br />Technical discipline.</h2>
              <p>
                I&apos;m a Systems Design Engineering student at the University
                of Waterloo interested in software, AI, and products that solve
                problems I actually care about.
              </p>
              <p>
                Away from the screen, you&apos;ll usually find me playing
                soccer, running, or watching a movie.
              </p>
            </div>
            <figure>
              <Image
                src={headshot}
                alt="Faisal Abuosbeh"
                sizes="(max-width: 700px) 42vw, 220px"
                priority
              />
              <figcaption>Based in Waterloo, Canada</figcaption>
            </figure>
          </div>
          <div className="stat-row">
            <div><strong>SYDE</strong><span>Waterloo</span></div>
            <div><strong>Full stack</strong><span>Focus</span></div>
            <div><strong>AI</strong><span>Interest</span></div>
          </div>
        </article>
      </section>

      <section
        className="pitch-section experience-pitch-section"
        id="experience"
        data-pitch-section="2"
      >
        <article className="pitch-card experience-card">
          <div className="card-kicker"><span>03</span> Match experience</div>
          <div className="experience-title-row">
            <div>
              <p className="tiny-label">Current club</p>
              <h2>Cyntry</h2>
            </div>
            <span className="season">2026</span>
          </div>
          <div className="role-block">
            <div className="role-number">10</div>
            <div>
              <h3>AI Software Developer</h3>
              <p>
                Building RAG workflows, compliance tooling, and full-stack
                product features with TypeScript, React, Node.js, and PostgreSQL.
              </p>
            </div>
          </div>
          <a className="text-link" href="/experiences">
            View the full match report <ArrowIcon />
          </a>
        </article>
      </section>

      <section
        className="pitch-section projects-pitch-section"
        id="projects"
        data-pitch-section="3"
      >
        <div className="projects-shell">
          <div className="projects-heading">
            <div className="card-kicker"><span>04</span> Selected plays</div>
            <h2>Built to<br /><em>make an impact.</em></h2>
          </div>
          <div className="project-list">
            {projects.map((project) => (
              <a
                className="project-row"
                href={project.href}
                target="_blank"
                rel="noreferrer"
                key={project.name}
              >
                <span className="project-number">{project.number}</span>
                <div className="project-copy">
                  <h3>{project.name}</h3>
                  <strong>{project.role}</strong>
                  <p>{project.description}</p>
                  <small>{project.stack}</small>
                </div>
                <i><ArrowIcon /></i>
              </a>
            ))}
          </div>
          <a className="all-projects-link" href="/projects">
            All projects <ArrowIcon />
          </a>
        </div>
      </section>

      <section
        className="pitch-section contact-pitch-section"
        id="contact"
        data-pitch-section="4"
      >
        <div className="final-whistle">
          <div className="card-kicker"><span>05</span> Full time</div>
          <p className="eyebrow">Have a project or an idea?</p>
          <h2>Let&apos;s make<br /><em>the next play.</em></h2>
          <a className="contact-button" href="mailto:faisal.abuosbeh@uwaterloo.ca">
            Start a conversation <ArrowIcon />
          </a>
          <div className="contact-links">
            <a href="/faisal_abuosbeh_resume.pdf" target="_blank">Résumé</a>
            <a href="https://github.com/faisal4-27" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/faisal-abuosbeh/" target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
      </section>
    </div>
  );
}
