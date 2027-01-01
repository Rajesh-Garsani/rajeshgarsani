import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import "./Projects.css";

/* Clean CKEditor HTML + decode entities like &nbsp; into readable text */
function cleanDescription(raw = "") {
  if (!raw) return "";
  let text = String(raw)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/p>\s*<p[^>]*>/gi, " ")
    .replace(/<\/div>\s*<div[^>]*>/gi, " ")
    .replace(/<li[^>]*>/gi, " • ")
    .replace(/<[^>]+>/g, "");

  // Decode HTML entities safely
  const txt = document.createElement("textarea");
  txt.innerHTML = text;
  return txt.value
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getProjectTags(project) {
  if (Array.isArray(project?.tags_list) && project.tags_list.length > 0) {
    return project.tags_list.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof project?.tags === "string" && project.tags.trim()) {
    return project.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

function Projects({ projects = [] }) {
  const list = Array.isArray(projects) ? projects : [];

  const viewportRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const updateControls = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const overflow = maxScroll > 4;
    setHasOverflow(overflow);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateControls();
    const el = viewportRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", updateControls);
    const timer = setTimeout(updateControls, 150);

    return () => {
      clearTimeout(timer);
      el.removeEventListener("scroll", updateControls);
      window.removeEventListener("resize", updateControls);
    };
  }, [updateControls, list.length]);

  const scrollByCard = (direction) => {
    const el = viewportRef.current;
    if (!el) return;

    const firstCard = el.querySelector(".project-card");
    const cardWidth = firstCard ? firstCard.offsetWidth : 320;
    const gap = 24;
    const amount = cardWidth + gap;

    el.scrollBy({
      left: direction === "next" ? amount : -amount,
      behavior: "smooth",
    });
  };

  // Show < > buttons automatically when there are more than 3 projects
  // OR when the cards overflow on smaller screens
  const showArrows = list.length > 3 || hasOverflow;

  const preparedProjects = useMemo(
    () =>
      list.map((p) => ({
        ...p,
        cleanDesc: cleanDescription(p.description),
        tagList: getProjectTags(p),
      })),
    [list]
  );

  if (preparedProjects.length === 0) return null;

  return (
    <section id="projects" className="projects-section">
      <div className="container">
        <div className="section-title">
          <h2>Projects</h2>
          <p className="projects-subtitle">
            Selected full-stack applications, automation tools and systems I have built
          </p>
        </div>

        <div className="projects-carousel-wrap">
          {showArrows && (
            <button
              type="button"
              className="projects-nav-btn prev"
              onClick={() => scrollByCard("prev")}
              disabled={!canScrollLeft}
              aria-label="Previous projects"
            >
              <i className="fas fa-chevron-left" />
            </button>
          )}

          <div
            className={`projects-track ${showArrows ? "with-arrows" : ""}`}
            ref={viewportRef}
          >
            {preparedProjects.map((project) => {
              const visibleTags = project.tagList.slice(0, 6);
              const extraTags = project.tagList.length - visibleTags.length;

              return (
                <article key={project.id} className="project-card">
                  <div className="project-img">
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={project.title || "Project preview"}
                        loading="lazy"
                      />
                    ) : (
                      <div className="project-img-placeholder">
                        <i className="fas fa-layer-group" />
                      </div>
                    )}
                  </div>

                  <div className="project-content">
                    <h3 className="project-title">{project.title}</h3>

                    <p className="project-desc">
                      {project.cleanDesc || "Full-stack software project."}
                    </p>

                    <div className="project-tags">
                      {visibleTags.map((tag, i) => (
                        <span className="project-tag" key={`${tag}-${i}`}>
                          {tag}
                        </span>
                      ))}
                      {extraTags > 0 && (
                        <span className="project-tag project-tag-more">
                          +{extraTags}
                        </span>
                      )}
                    </div>

                    <div className="project-links">
                      <Link
                        to={`/project/${project.id}`}
                        className="btn project-btn"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {showArrows && (
            <button
              type="button"
              className="projects-nav-btn next"
              onClick={() => scrollByCard("next")}
              disabled={!canScrollRight}
              aria-label="Next projects"
            >
              <i className="fas fa-chevron-right" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default Projects;
