import React, { useMemo, useRef, useState, useEffect, useCallback } from "react";
import "./Skills.css";

const ACCENT_PALETTE = [
  "16, 185, 129",   // emerald
  "6, 182, 212",    // cyan
  "139, 92, 246",   // violet
  "245, 158, 11",   // amber
  "236, 72, 153",   // rose
];

const DEFAULT_CATEGORIES = [
  {
    id: "backend",
    name: "Backend Development",
    slug: "backend-development",
    icon: "fa-code",
    description: "Documented technical capabilities in engineering cycles",
    skills: [
      { id: "b1", name: "Python" },
      { id: "b2", name: "Django" },
      { id: "b3", name: "Django REST Framework (DRF)" },
      { id: "b4", name: "RESTful API Development" },
      { id: "b5", name: "JWT Authentication" },
      { id: "b6", name: "Session-based Authentication" },
      { id: "b7", name: "Authorization Systems" },
      { id: "b8", name: "Secure Coding Practices" },
    ],
  },
  {
    id: "async",
    name: "Asynchronous Processing & Caching",
    slug: "async-caching",
    icon: "fa-bolt",
    description: "Background tasks, queues and real-time channels",
    skills: [
      { id: "a1", name: "Celery" },
      { id: "a2", name: "Redis" },
      { id: "a3", name: "Django Channels" },
      { id: "a4", name: "WebSockets" },
      { id: "a5", name: "Background Task Queues" },
    ],
  },
  {
    id: "frontend",
    name: "Frontend Development",
    slug: "frontend-development",
    icon: "fa-laptop-code",
    description: "Modern interfaces built with React and CSS",
    skills: [
      { id: "f1", name: "React.js" },
      { id: "f2", name: "JavaScript (ES6+)" },
      { id: "f3", name: "HTML5" },
      { id: "f4", name: "CSS3" },
      { id: "f5", name: "Tailwind CSS" },
      { id: "f6", name: "Bootstrap" },
    ],
  },
  {
    id: "databases",
    name: "Databases",
    slug: "databases",
    icon: "fa-database",
    description: "Modeling, querying and optimization",
    skills: [
      { id: "d1", name: "PostgreSQL" },
      { id: "d2", name: "SQLite" },
      { id: "d3", name: "MongoDB" },
      { id: "d4", name: "Django ORM" },
      { id: "d5", name: "Query Optimization" },
      { id: "d6", name: "Database Design" },
      { id: "d7", name: "Indexing" },
    ],
  },
  {
    id: "scraping",
    name: "Web Scraping & Automation",
    slug: "web-scraping",
    icon: "fa-globe",
    description: "Data extraction and workflow automation",
    skills: [
      { id: "w1", name: "Requests" },
      { id: "w2", name: "BeautifulSoup" },
      { id: "w3", name: "Scrapy" },
      { id: "w4", name: "Selenium" },
    ],
  },
  {
    id: "tools",
    name: "Tools & Technologies",
    slug: "tools-technologies",
    icon: "fa-tools",
    description: "Version control, deployment and integrations",
    skills: [
      { id: "t1", name: "Git" },
      { id: "t2", name: "GitHub" },
      { id: "t3", name: "CI/CD" },
      { id: "t4", name: "n8n" },
      { id: "t5", name: "Apify" },
      { id: "t6", name: "PythonAnywhere" },
      { id: "t7", name: "Vercel" },
    ],
  },
  {
    id: "core",
    name: "Core Competencies",
    slug: "core-competencies",
    icon: "fa-lightbulb",
    description: "Engineering fundamentals and problem solving",
    skills: [
      { id: "c1", name: "Object-Oriented Programming" },
      { id: "c2", name: "Data Structures" },
      { id: "c3", name: "Algorithms" },
      { id: "c4", name: "Debugging & Problem Solving" },
      { id: "c5", name: "Clean Code Architecture" },
      { id: "c6", name: "Code Review & Testing" },
    ],
  },
];

function CheckIcon() {
  return (
    <svg
      className="skill-check-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
    </svg>
  );
}

function shuffleArray(arr) {
  if (!Array.isArray(arr)) return [];
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Skills({ categories, tech = [], prof = [] }) {
  /* ---------- Normalize incoming categories safely ---------- */
  const normalized = useMemo(() => {
    if (Array.isArray(categories) && categories.length > 0) {
      return categories.map((cat, idx) => {
        const rawSkills = Array.isArray(cat?.skills) ? cat.skills : [];
        return {
          id: cat?.id ?? cat?.slug ?? idx,
          name: cat?.name ?? cat?.title ?? "Category",
          slug: cat?.slug ?? `category-${idx}`,
          icon: cat?.icon || "fa-code",
          description:
            cat?.description ||
            "Documented technical capabilities in engineering cycles",
          skills: rawSkills
            .filter(Boolean)
            .map((s, i) => ({
              id: typeof s === "object" && s !== null ? (s.id ?? `${idx}-${i}`) : `${idx}-${i}`,
              name: typeof s === "string" ? s : (s?.name ?? "Skill"),
            })),
        };
      });
    }

    if (Array.isArray(tech) && tech.length > 0) {
      return [
        {
          id: "technical",
          name: "Technical Skills",
          slug: "technical-skills",
          icon: "fa-code",
          description: "Languages, frameworks and tools",
          skills: tech.filter(Boolean).map((s, i) => ({
            id: s?.id ?? i,
            name: s?.name ?? String(s),
          })),
        },
      ];
    }

    if (Array.isArray(prof) && prof.length > 0) {
      return [
        {
          id: "professional",
          name: "Professional Skills",
          slug: "professional-skills",
          icon: "fa-lightbulb",
          description: "Collaboration, communication and delivery",
          skills: prof.filter(Boolean).map((s, i) => ({
            id: s?.id ?? i,
            name: s?.name ?? String(s),
          })),
        },
      ];
    }

    return DEFAULT_CATEGORIES;
  }, [categories, tech, prof]);

  /* ---------- Flatten & shuffle for top marquee ---------- */
  const randomSkills = useMemo(() => {
    const seen = new Set();
    const flat = [];

    normalized.forEach((cat) => {
      const list = Array.isArray(cat?.skills) ? cat.skills : [];
      list.forEach((skill) => {
        const key = (skill?.name || "").toLowerCase().trim();
        if (!key || seen.has(key)) return;
        seen.add(key);
        flat.push({ id: `${cat.id}-${skill.id}`, name: skill.name });
      });
    });

    const shuffled = shuffleArray(flat);
    return shuffled.map((item, idx) => ({
      ...item,
      accent: ACCENT_PALETTE[idx % ACCENT_PALETTE.length],
    }));
  }, [normalized]);

  /* ---------- Active category ---------- */
  const [activeId, setActiveId] = useState(normalized[0]?.id);
  const activeCategory =
    normalized.find((c) => c.id === activeId) || normalized[0];

  /* ---------- Scroll buttons for category strip ---------- */
  const tabsViewportRef = useRef(null);
  const tabRefs = useRef({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = tabsViewportRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const el = tabsViewportRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      el.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [updateScrollButtons, normalized]);

  useEffect(() => {
    const tabEl = tabRefs.current[activeId];
    const viewport = tabsViewportRef.current;
    if (!tabEl || !viewport) return;

    const tabLeft = tabEl.offsetLeft;
    const tabWidth = tabEl.offsetWidth;
    const viewLeft = viewport.scrollLeft;
    const viewWidth = viewport.clientWidth;

    const isOutOfView =
      tabLeft < viewLeft || tabLeft + tabWidth > viewLeft + viewWidth;

    if (isOutOfView) {
      const target = tabLeft - viewWidth / 2 + tabWidth / 2;
      viewport.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
    }
  }, [activeId]);

  const scrollTabs = (direction) => {
    const el = tabsViewportRef.current;
    if (!el) return;
    const step = Math.max(220, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  const marqueeDuration = Math.max(28, randomSkills.length * 1.6);
  const activeSkills = Array.isArray(activeCategory?.skills)
    ? activeCategory.skills
    : [];

  return (
    <section id="skills" className="skills-section">
      {/* 1. Full-width top random skills band */}
      {randomSkills.length > 0 && (
        <div className="random-skills-marquee" aria-label="All skills marquee">
          <div
            className="random-skills-track"
            style={{ "--random-duration": `${marqueeDuration}s` }}
          >
            <div className="random-skills-group">
              {randomSkills.map((skill, idx) => (
                <span
                  className="skill-marquee-pill"
                  key={`a-${skill.id}-${idx}`}
                  style={{ "--chip-rgb": skill.accent }}
                >
                  <span className="skill-marquee-dot" />
                  {skill.name}
                </span>
              ))}
            </div>
            <div className="random-skills-group" aria-hidden="true">
              {randomSkills.map((skill, idx) => (
                <span
                  className="skill-marquee-pill"
                  key={`b-${skill.id}-${idx}`}
                  style={{ "--chip-rgb": skill.accent }}
                >
                  <span className="skill-marquee-dot" />
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="container">
        <div className="section-title">
          <h2>My Tech Stack</h2>
        </div>

        {/* 2. Categories strip with manual < > buttons */}
        {normalized.length > 0 && (
          <div className="category-nav-wrapper">
            <button
              type="button"
              className="category-nav-btn"
              onClick={() => scrollTabs("prev")}
              disabled={!canScrollLeft}
              aria-label="Scroll categories left"
            >
              <i className="fas fa-chevron-left" />
            </button>

            <div
              className="category-tabs-viewport"
              ref={tabsViewportRef}
              role="tablist"
              aria-label="Skill categories"
            >
              {normalized.map((cat) => {
                const isActive = cat.id === activeCategory?.id;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    ref={(el) => {
                      if (el) tabRefs.current[cat.id] = el;
                    }}
                    role="tab"
                    aria-selected={isActive}
                    className={`category-tab ${isActive ? "is-active" : ""}`}
                    onClick={() => setActiveId(cat.id)}
                  >
                    <i className={`fas ${cat.icon}`} aria-hidden="true" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="category-nav-btn"
              onClick={() => scrollTabs("next")}
              disabled={!canScrollRight}
              aria-label="Scroll categories right"
            >
              <i className="fas fa-chevron-right" />
            </button>
          </div>
        )}

        {/* 3. Active category skills card */}
        {activeCategory && (
          <div className="skills-card-wrap">
            <article className="skill-category-card" key={activeCategory.id}>
              <div className="skill-category-header">
                <div className="skill-category-icon" aria-hidden="true">
                  <i className={`fas ${activeCategory.icon}`} />
                </div>
                <div className="skill-category-title-group">
                  <h3>{activeCategory.name}</h3>
                  <p>{activeCategory.description}</p>
                </div>
                <span className="skill-count">{activeSkills.length}</span>
              </div>

              {activeSkills.length > 0 ? (
                <div className="skill-grid">
                  {activeSkills.map((skill) => (
                    <div className="skill-row" key={skill.id}>
                      <CheckIcon />
                      <span>{skill.name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "var(--gray)", textAlign: "center", padding: "1rem 0" }}>
                  No skills listed in this category yet.
                </p>
              )}
            </article>
          </div>
        )}
      </div>
    </section>
  );
}

export default Skills;
