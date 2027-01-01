import React, { useMemo, useRef, useState, useEffect, useCallback } from "react";
import "./Skills.css";

const ACCENT_PALETTE = [
  "16, 185, 129", // emerald
  "6, 182, 212",  // cyan
  "20, 184, 166", // teal
  "59, 130, 246", // blue
  "139, 92, 246", // violet
];

const DEFAULT_CATEGORIES = [
  {
    id: "backend",
    name: "Backend Development",
    slug: "backend-development",
    description: "APIs, authentication, and server-side architecture",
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
    description: "Background tasks, queues, and real-time channels",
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
    description: "Modeling, querying, and performance optimization",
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
    description: "Version control, deployment, and integrations",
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

const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";
const SIMPLE = "https://cdn.simpleicons.org";

/* =========================================================
   Auto-resolve tech logo & brand color from skill name
   ========================================================= */
function resolveSkillLogo(rawName = "") {
  const n = rawName.toLowerCase().trim();

  const rules = [
    { test: /django rest|drf/, url: `${SIMPLE}/django/0C4B33`, color: "12, 75, 51", invertDark: false },
    { test: /django channels|websocket/, url: `${SIMPLE}/socketdotio/010101`, color: "15, 23, 42", invertDark: true },
    { test: /django orm|django/, url: `${DEVICON}/django/django-plain.svg`, color: "12, 75, 51", invertDark: false },
    { test: /pythonanywhere|python/, url: `${DEVICON}/python/python-original.svg`, color: "55, 118, 171", invertDark: false },
    { test: /react/, url: `${DEVICON}/react/react-original.svg`, color: "8, 145, 178", invertDark: false },
    { test: /javascript|es6/, url: `${DEVICON}/javascript/javascript-original.svg`, color: "202, 138, 4", invertDark: false },
    { test: /html5|html/, url: `${DEVICON}/html5/html5-original.svg`, color: "227, 79, 38", invertDark: false },
    { test: /css3|css/, url: `${DEVICON}/css3/css3-original.svg`, color: "21, 114, 182", invertDark: false },
    { test: /tailwind/, url: `${DEVICON}/tailwindcss/tailwindcss-original.svg`, color: "6, 182, 212", invertDark: false },
    { test: /bootstrap/, url: `${DEVICON}/bootstrap/bootstrap-original.svg`, color: "121, 82, 179", invertDark: false },
    { test: /postgres/, url: `${DEVICON}/postgresql/postgresql-original.svg`, color: "65, 105, 225", invertDark: false },
    { test: /sqlite/, url: `${DEVICON}/sqlite/sqlite-original.svg`, color: 6, color: "4, 116, 139", invertDark: false },
    { test: /mongo/, url: `${DEVICON}/mongodb/mongodb-original.svg`, color: "71, 162, 72", invertDark: false },
    { test: /redis/, url: `${DEVICON}/redis/redis-original.svg`, color: "220, 56, 45", invertDark: false },
    { test: /celery/, url: `${SIMPLE}/celery/37814A`, color: "55, 129, 74", invertDark: false },
    { test: /scrapy/, url: `${SIMPLE}/scrapy/60A839`, color: "96, 168, 57", invertDark: false },
    { test: /selenium/, url: `${DEVICON}/selenium/selenium-original.svg`, color: "67, 176, 42", invertDark: false },
    { test: /beautifulsoup/, url: `${SIMPLE}/python/3776AB`, color: "55, 118, 171", invertDark: false },
    { test: /requests/, url: `${SIMPLE}/curl/073551`, color: "7, 53, 81", invertDark: false },
    { test: /git\b|github/, url: `${DEVICON}/github/github-original.svg`, color: "51, 65, 85", invertDark: true },
    { test: /git/, url: `${DEVICON}/git/git-original.svg`, color: "240, 80, 50", invertDark: false },
    { test: /ci\/cd|github actions/, url: `${SIMPLE}/githubactions/2088FF`, color: "32, 136, 255", invertDark: false },
    { test: /n8n/, url: `${SIMPLE}/n8n/EA4B71`, color: "234, 75, 113", invertDark: false },
    { test: /apify/, url: `${SIMPLE}/apify/97D7FF`, color: "14, 165, 233", invertDark: false },
    { test: /vercel/, url: `${SIMPLE}/vercel/000000`, color: "15, 23, 42", invertDark: true },
    { test: /jwt|auth/, url: `${SIMPLE}/jsonwebtokens/D63AFF`, color: "139, 92, 246", invertDark: false },
    { test: /rest|api/, url: `${SIMPLE}/openapiinitiative/6BA539`, color: "16, 185, 129", invertDark: false },
    { test: /mongo|database|query|index|orm/, url: `${SIMPLE}/databricks/FF3621`, color: "16, 185, 129", invertDark: false },
    { test: /test|code review/, url: `${SIMPLE}/pytest/0A9EDC`, color: "6, 182, 212", invertDark: false },
    { test: /socket/, url: `${SIMPLE}/socketdotio/010101`, color: "15, 23, 42", invertDark: true },
  ];

  for (const rule of rules) {
    if (rule.test.test(n)) {
      return {
        url: rule.url,
        color: rule.color,
        invertDark: rule.invertDark || false,
      };
    }
  }

  return {
    url: null,
    color: "16, 185, 129",
    invertDark: false,
  };
}

/* =========================================================
   Distinct Category SVG Icons (replaces generic </>)
   ========================================================= */
function CategoryIcon({ category }) {
  const key = `${category?.slug || ""} ${category?.name || ""}`.toLowerCase();

  if (key.includes("back") || key.includes("server")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="6" rx="2" />
        <rect x="3" y="14" width="18" height="6" rx="2" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
        <line x1="7" y1="17" x2="7.01" y2="17" />
      </svg>
    );
  }
  if (key.includes("async") || key.includes("cache") || key.includes("queue")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2" />
      </svg>
    );
  }
  if (key.includes("front") || key.includes("ui")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    );
  }
  if (key.includes("data")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    );
  }
  if (key.includes("scrap") || key.includes("auto")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    );
  }
  if (key.includes("tool")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="skill-check-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/* Skill Logo Image with graceful fallback */
function SkillLogo({ name, size = 18 }) {
  const [failed, setFailed] = useState(false);
  const logo = useMemo(() => resolveSkillLogo(name), [name]);

  if (!logo.url || failed) {
    return (
      <span
        className="skill-logo-fallback"
        style={{
          width: size,
          height: size,
          background: `rgba(${logo.color}, 0.18)`,
          color: `rgb(${logo.color})`,
          fontSize: Math.max(10, size * 0.58),
        }}
        aria-hidden="true"
      >
        {String(name || "?").trim().charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={logo.url}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      className={`skill-logo-img ${logo.invertDark ? "invert-dark" : ""}`}
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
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
          description:
            cat?.description ||
            "Documented technical capabilities in engineering cycles",
          skills: rawSkills
            .filter(Boolean)
            .map((s, i) => ({
              id:
                typeof s === "object" && s !== null
                  ? s.id ?? `${idx}-${i}`
                  : `${idx}-${i}`,
              name: typeof s === "string" ? s : s?.name ?? "Skill",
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

  /* ---------- Flatten unique skills for bottom marquee ---------- */
  const allMarqueeSkills = useMemo(() => {
    const seen = new Set();
    const flat = [];

    normalized.forEach((cat) => {
      const list = Array.isArray(cat?.skills) ? cat.skills : [];
      list.forEach((skill) => {
        const key = (skill?.name || "").toLowerCase().trim();
        if (!key || seen.has(key)) return;
        seen.add(key);
        flat.push({
          id: `${cat.id}-${skill.id}`,
          name: skill.name,
        });
      });
    });

    const shuffled = shuffleArray(flat);
    return shuffled.map((item, idx) => {
      const logo = resolveSkillLogo(item.name);
      return {
        ...item,
        accent: ACCENT_PALETTE[idx % ACCENT_PALETTE.length],
        brandColor: logo.color,
        invertDark: logo.invertDark,
      };
    });
  }, [normalized]);

  /* ---------- Active category ---------- */
  const [activeId, setActiveId] = useState(normalized[0]?.id);
  const activeCategory =
    normalized.find((c) => c.id === activeId) || normalized[0];

  /* ---------- Scroll controls for category strip ---------- */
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

  const marqueeDuration = Math.max(32, allMarqueeSkills.length * 1.9);
  const activeSkills = Array.isArray(activeCategory?.skills)
    ? activeCategory.skills
    : [];

  return (
    <section id="skills" className="skills-section">
      <div className="container">
        <div className="section-title">
          <h2>My Tech Stack</h2>
          <p className="skills-subtitle">
            Core technologies, tools and engineering practices I work with
          </p>
        </div>

        {/* 1. Category Tabs Strip */}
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
                    <span className="category-tab-icon" aria-hidden="true">
                      <CategoryIcon category={cat} />
                    </span>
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

        {/* 2. Active Category Skill Card */}
        {activeCategory && (
          <div className="skills-card-wrap">
            <article className="skill-category-card" key={activeCategory.id}>
              <div className="skill-category-header">
                <div className="skill-category-icon" aria-hidden="true">
                  <CategoryIcon category={activeCategory} />
                </div>
                <div className="skill-category-title-group">
                  <h3>{activeCategory.name}</h3>
                  <p>{activeCategory.description}</p>
                </div>
                <span className="skill-count">
                  {activeSkills.length} {activeSkills.length === 1 ? "skill" : "skills"}
                </span>
              </div>

              {activeSkills.length > 0 ? (
                <div className="skill-grid">
                  {activeSkills.map((skill) => {
                    const logo = resolveSkillLogo(skill.name);
                    return (
                      <div
                        className="skill-row"
                        key={skill.id}
                        style={{ "--brand-rgb": logo.color }}
                      >
                        <span className="skill-row-icon">
                          <SkillLogo name={skill.name} size={18} />
                        </span>
                        <span className="skill-row-name">{skill.name}</span>
                        <CheckIcon />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="skills-empty">
                  No skills listed in this category yet.
                </p>
              )}
            </article>
          </div>
        )}
      </div>

      {/* 3. Continuous Moving Skills Band (with auto tech logos) — BELOW cards */}
      {allMarqueeSkills.length > 0 && (
        <div className="skills-marquee-band" aria-label="All technologies">
          <div
            className="skills-marquee-track"
            style={{ "--marquee-duration": `${marqueeDuration}s` }}
          >
            {[0, 1].map((groupIdx) => (
              <div
                className="skills-marquee-group"
                key={groupIdx}
                aria-hidden={groupIdx === 1 ? "true" : undefined}
              >
                {allMarqueeSkills.map((skill, idx) => {
                  const logo = resolveSkillLogo(skill.name);
                  return (
                    <div
                      className="skill-marquee-chip"
                      key={`${groupIdx}-${skill.id}-${idx}`}
                      style={{ "--chip-rgb": logo.color }}
                    >
                      <span className="skill-marquee-logo">
                        <SkillLogo name={skill.name} size={18} />
                      </span>
                      <span>{skill.name}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default Skills;
