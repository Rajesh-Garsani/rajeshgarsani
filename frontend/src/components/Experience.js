import React from "react";
import "./Experience.css";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function stripHtml(html = "") {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function Experience({ experiences = [] }) {
  if (!experiences || experiences.length === 0) return null;

  return (
    <section id="experience" className="experience-section">
      <div className="container">
        <div className="section-title">
          <h2>Experience</h2>
        </div>

        <div className="experience-timeline">
          {experiences.map((exp) => {
            const skills = exp.skills_list || [];
            const start = formatDate(exp.start_date);
            const end = exp.is_current ? "Present" : formatDate(exp.end_date);
            const descText = stripHtml(exp.description);

            return (
              <article key={exp.id} className="timeline-item">
                <span className="timeline-dot" aria-hidden="true" />

                <div className="experience-card">
                  <div className="experience-top">
                    <div>
                      <h3 className="experience-role">{exp.title}</h3>
                      {exp.company && (
                        <p className="experience-company">
                          <i className="fas fa-building" aria-hidden="true" />
                          {exp.company}
                        </p>
                      )}
                    </div>

                    <div className="experience-meta">
                      <span className="experience-date">
                        <i className="far fa-calendar-alt" aria-hidden="true" />
                        {start} – {end}
                        {exp.is_current && <em className="current-badge">Current</em>}
                      </span>
                      {exp.location && (
                        <span className="experience-location">
                          <i className="fas fa-map-marker-alt" aria-hidden="true" />
                          {exp.location}
                        </span>
                      )}
                    </div>
                  </div>

                  {descText && <p className="experience-desc">{descText}</p>}

                  {skills.length > 0 && (
                    <div className="experience-skills">
                      {skills.map((skill, idx) => (
                        <span key={idx} className="experience-skill-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Experience;