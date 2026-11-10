"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import headshot from "@/public/faisal_professional_headshot.jpg";

const STATIONS = ["Intro", "About", "Experience", "Projects", "Skills", "Contact"];

const projects = [
  {
    name: "QuickKicks",
    detail: "Real-time multiplayer fantasy soccer",
    stack: "React · Fastify · Socket.IO · PostgreSQL",
    href: "https://github.com/faisal4-27/QuickKicks",
  },
  {
    name: "Route Runner",
    detail: "A smarter loop-route generator for runners",
    stack: "Python · FastAPI · Leaflet · OSRM",
    href: "https://routerunner-eight.vercel.app/",
  },
  {
    name: "Coven",
    detail: "An accessibility-first student day planner",
    stack: "TypeScript · React · OCR · Vitest",
    href: "https://coven-henna.vercel.app/",
  },
];

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

function FieldMarkings() {
  return (
    <>
      <div className="jf-outline" />
      <div className="jf-halfway" />
      <div className="jf-centre-circle" />
      <i className="jf-spot jf-centre-spot" />
      <div className="jf-box jf-box-top" />
      <div className="jf-small-box jf-small-box-top" />
      <i className="jf-spot jf-spot-top" />
      <div className="jf-goal jf-goal-top" />
      <div className="jf-box jf-box-bottom" />
      <div className="jf-small-box jf-small-box-bottom" />
      <i className="jf-spot jf-spot-bottom" />
      <div className="jf-goal jf-goal-bottom" />
    </>
  );
}

function StationLabel({ number, children }) {
  return (
    <div className="station-label">
      <span>{number}</span>
      {children}
    </div>
  );
}

function FieldWorld() {
  return (
    <div className="jf-scene" aria-live="polite">
      <div className="jf-camera">
        <div className="jf-pitch">
          <FieldMarkings />
          <div className="jf-route" aria-hidden="true">
            <span /><span /><span /><span /><span /><span />
          </div>

          <article className="field-station station-intro" data-station="0">
            <StationLabel number="01">Kickoff</StationLabel>
            <p className="station-overline">Systems designer · Software builder</p>
            <h1>Faisal<br /><em>Abuosbeh</em></h1>
            <p className="intro-copy">
              I build thoughtful digital products with the vision to see the
              whole field and the technical range to make the play.
            </p>
            <a className="station-cta" href="#about">
              Move up the pitch <Arrow />
            </a>
          </article>

          <article className="field-station station-about" data-station="1">
            <StationLabel number="02">Player profile</StationLabel>
            <div className="about-station-grid">
              <div>
                <h2>Creative vision.<br /><em>Technical discipline.</em></h2>
                <p>
                  I&apos;m a Systems Design Engineering student at the University
                  of Waterloo interested in software, AI, and products that
                  solve problems I genuinely care about.
                </p>
                <div className="education-strip">
                  <span>Education</span>
                  <strong>University of Waterloo</strong>
                  <small>B.A.Sc. Systems Design Engineering</small>
                </div>
              </div>
              <Image src={headshot} alt="Faisal Abuosbeh" sizes="180px" priority />
            </div>
          </article>

          <article className="field-station station-experience" data-station="2">
            <StationLabel number="03">Experience</StationLabel>
            <div className="club-heading">
              <div>
                <span>Current club</span>
                <h2>Cyntry</h2>
              </div>
              <strong>2026</strong>
            </div>
            <div className="lineup-row">
              <span className="shirt-number">10</span>
              <div>
                <h3>AI Software Developer</h3>
                <p>
                  Building RAG workflows, compliance tooling, and full-stack
                  product features with TypeScript, React, Node.js, and PostgreSQL.
                </p>
              </div>
            </div>
            <div className="experience-footer">
              <span>Mississauga, ON</span>
              <span>Jan 2026 — Present</span>
            </div>
          </article>

          <article className="field-station station-projects" data-station="3">
            <StationLabel number="04">Selected projects</StationLabel>
            <h2>Plays that<br /><em>made an impact.</em></h2>
            <div className="field-project-list">
              {projects.map((project, index) => (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  key={project.name}
                >
                  <span>0{index + 1}</span>
                  <div>
                    <h3>{project.name}</h3>
                    <p>{project.detail}</p>
                    <small>{project.stack}</small>
                  </div>
                  <Arrow />
                </a>
              ))}
            </div>
          </article>

          <article className="field-station station-skills" data-station="4">
            <StationLabel number="05">The formation</StationLabel>
            <h2>Technical<br /><em>lineup.</em></h2>
            <div className="formation">
              <div className="formation-line">
                <span>React</span><span>TypeScript</span><span>Python</span>
              </div>
              <div className="formation-line">
                <span>Node.js</span><span>FastAPI</span><span>PostgreSQL</span>
              </div>
              <div className="formation-line">
                <span>Redis</span><span>Docker</span><span>AWS</span>
              </div>
              <div className="formation-line">
                <span>REST APIs</span><span>RAG</span><span>Figma</span>
              </div>
            </div>
          </article>

          <article className="field-station station-contact" data-station="5">
            <StationLabel number="06">Final whistle</StationLabel>
            <p className="station-overline">Have a project or an idea?</p>
            <h2>Let&apos;s make<br /><em>the next play.</em></h2>
            <a className="contact-cta" href="mailto:faisal.abuosbeh@uwaterloo.ca">
              Start a conversation <Arrow />
            </a>
            <div className="station-socials">
              <a href="/faisal_abuosbeh_resume.pdf" target="_blank">Résumé</a>
              <a href="https://github.com/faisal4-27" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/faisal-abuosbeh/" target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

export default function PitchPortfolio() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const stops = Array.from(document.querySelectorAll("[data-journey-stop]"));
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActiveStage(Number(current.target.dataset.journeyStop));
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );

    stops.forEach((stop) => observer.observe(stop));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pitch-portfolio field-journey" data-stage={activeStage}>
      <FieldWorld />
      <div className="journey-status" aria-hidden="true">
        <span>0{activeStage + 1}</span>
        <div><i style={{ width: `${((activeStage + 1) / STATIONS.length) * 100}%` }} /></div>
        <strong>{STATIONS[activeStage]}</strong>
      </div>
      <div className="journey-scroll-track">
        {["kickoff", "about", "experience", "projects", "skills", "contact"].map(
          (id, index) => (
            <section
              id={id}
              data-journey-stop={index}
              aria-label={STATIONS[index]}
              key={id}
            />
          ),
        )}
      </div>
    </div>
  );
}
