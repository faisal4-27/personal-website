export const metadata = {
  title: "Faisal Abuosbeh | Projects",
};

export default function ProjectsPage() {
  return (
    <div className="section-stack-tight">
      <div className="page-heading">
        <h1 className="page-title">Projects</h1>
        <span
          className="heading-underline heading-underline-green"
          aria-hidden="true"
        ></span>
      </div>

      <div className="projects-grid">
        <article className="project-card">
          <div className="project-top">
            <span
              className="project-accent project-accent-green"
              aria-hidden="true"
            ></span>
            <h2 className="project-title">Coven</h2>
            <div className="project-icons">
              <a
                className="project-icon"
                href="https://github.com/faisal4-27/coven"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
              </a>
              <a
                className="project-icon"
                href="https://coven-henna.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Live site"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>
          </div>
          <p className="project-desc">
            An accessibility app that plans a UofT student&apos;s day around
            light sensitivity, deadline pileups, tight budgets, or burnout, and
            won 1st place in the advanced track at UofTHacks&apos; Hack or Treat.
            Its &ldquo;Zombie mode&rdquo; low-energy planner extracts a
            student&apos;s ACORN timetable from a PDF or screenshot with
            in-browser OCR, then minimizes walking using indoor connections,
            transit, and precomputed distances. Deterministic TypeScript
            planning logic is kept separate from the React UI, with routing data
            precomputed offline so plans generate instantly with no API calls.
          </p>
          <div className="tag-row">
            <span className="tag-muted">TypeScript</span>
            <span className="tag-muted">React</span>
            <span className="tag-muted">Node.js</span>
            <span className="tag-muted">Vitest</span>
            <span className="tag-muted">OCR</span>
          </div>
        </article>

        <article className="project-card">
          <div className="project-top">
            <span
              className="project-accent project-accent-red"
              aria-hidden="true"
            ></span>
            <h2 className="project-title">QuickKicks</h2>
            <div className="project-icons">
              <a
                className="project-icon"
                href="https://github.com/faisal4-27/QuickKicks"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
              </a>
              <a
                className="project-icon"
                href="https://quickkicks.onrender.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Live site"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>
          </div>
          <p className="project-desc">
            A real-time multiplayer fantasy soccer platform where friends
            snake-draft players from a live fixture and score points from that
            match. Built with React, Fastify, and Socket.IO, with PostgreSQL for
            persistent game and draft data and Redis to keep draft rooms synced
            live and handle reconnects. Supports live scoring for drafts,
            trades, and power-ups on one standard point system, tested with
            simulated match data. Prototyped in Figma, with the server as the
            source of truth so every player stays in sync.
          </p>
          <div className="tag-row">
            <span className="tag-muted">React</span>
            <span className="tag-muted">Fastify</span>
            <span className="tag-muted">Socket.IO</span>
            <span className="tag-muted">PostgreSQL</span>
            <span className="tag-muted">Redis</span>
          </div>
        </article>

        <article className="project-card">
          <div className="project-top">
            <span
              className="project-accent project-accent-green"
              aria-hidden="true"
            ></span>
            <h2 className="project-title">Route Runner</h2>
            <div className="project-icons">
              <a
                className="project-icon"
                href="https://github.com/faisal4-27/routerunner"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
              </a>
              <a
                className="project-icon"
                href="https://routerunner-eight.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Live site"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
              <a
                className="project-icon"
                href="https://youtu.be/u5UfaHgSTVc"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Demo video"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polygon points="10 8 16 12 10 16 10 8" />
                </svg>
              </a>
            </div>
          </div>
          <p className="project-desc">
            A full-stack running route generator that creates loop routes from
            any starting point and target distance, pulling in OSRM routing,
            Photon geocoding, Open-Meteo elevation, and Overpass traffic-signal
            data. An iterative route-fitting algorithm places waypoints on a
            circle and nudges each one inward or outward to land routes within
            8% of the target distance, while several layouts are generated in
            parallel with asyncio and the best is picked by a weighted score
            (distance accuracy, U-turns, doubling back). Prototyped in Figma,
            then built as a responsive map-first app with autocomplete search
            and an elevation chart.
          </p>
          <div className="tag-row">
            <span className="tag-muted">Python</span>
            <span className="tag-muted">FastAPI</span>
            <span className="tag-muted">asyncio</span>
            <span className="tag-muted">JavaScript</span>
            <span className="tag-muted">Leaflet.js</span>
          </div>
        </article>

        <article className="project-card">
          <div className="project-top">
            <span
              className="project-accent project-accent-red"
              aria-hidden="true"
            ></span>
            <h2 className="project-title">Pearson Airport Taxi Optimization</h2>
            <div className="project-icons">
              <a
                className="project-icon"
                href="https://docs.google.com/presentation/d/1A1gTbfGwMS-E203qXgA4SD2rx6PAZGAHAeFz2e8MhT8/edit?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Presentation slides"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </a>
            </div>
          </div>
          <p className="project-desc">
            A machine learning project that optimizes aircraft taxiing at Pearson
            Airport. A CNN-based model is trained on real flight data to predict
            runway congestion before aircraft land, and those predictions are used
            to dynamically reroute gate taxi paths away from high-traffic areas,
            reducing overall ground-movement delays. Built for the Industry 4.0
            Case Competition, which it went on to win.
          </p>
          <div className="tag-row">
            <span className="tag-muted">Python</span>
            <span className="tag-muted">Machine Learning</span>
            <span className="tag-muted">NumPy</span>
            <span className="tag-muted">GeoPandas</span>
          </div>
        </article>
      </div>
    </div>
  );
}
