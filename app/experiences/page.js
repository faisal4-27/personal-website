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
              Build an Evidence Centre and auditor role with TypeScript, Node.js
              (Express), React, and PostgreSQL, so auditors can review submitted
              compliance evidence in one place. Develop an LLM-powered policy
              wizard and policy library that generates client policies up to 90%
              faster than drafting them manually. Build auditor and consultant
              dashboards and the user landing page, improve the compliance
              dashboard, task approval workflow, and notification centre, and
              redesign parts of user and auditor onboarding, prototyping
              interfaces in Figma to align on design and streamline
              development.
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
              endpoints for user activity, assessments, and platform features,
              along with the PostgreSQL tables behind them. Deployed updates to a
              DigitalOcean production environment, managing environment
              variables (including Mailgun email delivery), custom domain
              configuration, and Spaces object storage for file uploads, and
              used Docker to run, monitor, and troubleshoot containers during
              testing.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
