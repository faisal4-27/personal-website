export const metadata = {
  title: "Faisal Abuosbeh | Experiences",
};

export default function ExperiencesPage() {
  return (
    <div className="section-stack-tight">
      <div className="page-heading">
        <h1 className="page-title">Experiences</h1>
        <span
          className="heading-underline heading-underline-red"
          aria-hidden="true"
        ></span>
      </div>

      <div className="timeline">
        <article className="experience-row">
          <div className="experience-content">
            <div className="experience-top">
              <div className="experience-heading">
                <img
                  className="experience-logo"
                  src="/Cyntry_Logo_Transparency%20Colour_Vertical.png"
                  alt="Cyntry logo"
                />
                <div>
                  <span className="experience-role">AI Software Developer</span>
                  <div className="experience-company">Cyntry</div>
                </div>
              </div>
              <div className="experience-meta">
                <div>Sep 2026 — Present</div>
                <div>Mississauga, ON</div>
              </div>
            </div>
            <p className="experience-desc">
              Build a Retrieval-Augmented Generation (RAG) pipeline that lets
              consultants generate client policies in minutes instead of
              drafting them manually. Design and build an Evidence Centre and
              auditor review workflow with TypeScript, Node.js, React, and
              PostgreSQL, so companies can centralize evidence per framework
              while auditors approve or reject it in one workspace. Integrate a
              Cyntry learning platform into the GRC SaaS via external REST APIs,
              and expand compliance framework mapping, onboard new frameworks,
              and enhance vendor management across the platform.
            </p>
          </div>
        </article>

        <article className="experience-row">
          <div className="experience-content">
            <div className="experience-top">
              <div className="experience-heading">
                <img
                  className="experience-logo"
                  src="/Cyntry_Logo_Transparency%20Colour_Vertical.png"
                  alt="Cyntry logo"
                />
                <div>
                  <span className="experience-role">AI Software Developer</span>
                  <div className="experience-company">Cyntry</div>
                </div>
              </div>
              <div className="experience-meta">
                <div>Jan 2026 — Apr 2026</div>
                <div>Mississauga, ON</div>
              </div>
            </div>
            <p className="experience-desc">
              Built core features for an early-stage GRC SaaS platform (MFA, a
              risk register, a compliance calendar, and a multi-framework
              dashboard) using TypeScript, Node.js (Express), and React, cutting
              consultants&apos; manual work by up to 50%. Designed 25+ REST API
              endpoints and the PostgreSQL tables behind them, deployed updates
              to a DigitalOcean production environment with Mailgun email
              delivery and Spaces object storage, used Docker to run and
              troubleshoot containers, and prototyped UI in Figma before
              implementation.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
