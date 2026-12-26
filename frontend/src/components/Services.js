import React, { useMemo, useState } from "react";
import "./Services.css";

const CATEGORY_ORDER = [
  "Full Stack Website Development",
  "Backend Development",
  "Frontend Development",
  "Web Scraping",
  "Other",
];

function CheckIcon({ className = "" }) {
  return (
    <svg
      className={`svc-check ${className}`}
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

function Services({ packages = [], faqs = [] }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState(null);

  /* ---------- categories with counts ---------- */
  const categories = useMemo(() => {
    const counts = {};
    packages.forEach((p) => {
      if (!p.category) return;
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    const present = Object.keys(counts);
    const ordered = CATEGORY_ORDER.filter((c) => counts[c]);
    const extras = present.filter((c) => !CATEGORY_ORDER.includes(c));

    return [
      { name: "All", count: packages.length },
      ...[...ordered, ...extras].map((name) => ({
        name,
        count: counts[name],
      })),
    ];
  }, [packages]);

  const filteredPackages = useMemo(() => {
    if (activeCategory === "All") return packages;
    return packages.filter((p) => p.category === activeCategory);
  }, [packages, activeCategory]);

  const toggleFaq = (idx) => {
    setOpenFaq((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="services" className="services-page">
      {/* Ambient hero header */}
      <div className="services-hero">
        <div className="container">
          <span className="services-eyebrow">What I offer</span>
          <h2 className="services-hero-title">Services &amp; Packages</h2>
          <p className="services-hero-subtitle">
            Transparent pricing, clear deliverables, and reliable delivery —
            choose a package below or reach out for something custom.
          </p>
        </div>
      </div>

      <div className="container">
        {/* Category filter */}
        {categories.length > 1 && (
          <div
            className="services-filter"
            role="tablist"
            aria-label="Service categories"
          >
            {categories.map(({ name, count }) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={activeCategory === name}
                className={`services-filter-btn ${
                  activeCategory === name ? "is-active" : ""
                }`}
                onClick={() => setActiveCategory(name)}
              >
                <span>{name}</span>
                <em className="services-filter-count">{count}</em>
              </button>
            ))}
          </div>
        )}

        {/* Packages grid */}
        {filteredPackages.length === 0 ? (
          <div className="services-empty">
            <i className="fas fa-box-open" aria-hidden="true" />
            <p>No service packages available right now.</p>
          </div>
        ) : (
          <div className="services-grid">
            {filteredPackages.map((pkg) => {
              const features = pkg.features_list || [];
              return (
                <article
                  key={pkg.id}
                  className={`service-card ${
                    pkg.is_best_seller ? "is-best-seller" : ""
                  }`}
                >
                  {pkg.is_best_seller && (
                    <span className="service-ribbon">
                      <i className="fas fa-star" aria-hidden="true" />
                      Best Seller
                    </span>
                  )}

                  <div className="service-card-head">
                    <span className="service-category">{pkg.category}</span>
                    <span className="service-tier">{pkg.name}</span>
                  </div>

                  <h3 className="service-title">{pkg.title}</h3>
                  <p className="service-desc">{pkg.description}</p>

                  <div className="service-price">
                    <span className="service-price-amount">{pkg.price}</span>
                    <span className="service-price-label">starting at</span>
                  </div>

                  <div className="service-pills">
                    <span className="service-pill">
                      <i className="far fa-clock" aria-hidden="true" />
                      {pkg.delivery_time}
                    </span>
                    <span className="service-pill">
                      <i className="fas fa-sync-alt" aria-hidden="true" />
                      {pkg.revisions}
                    </span>
                  </div>

                  {features.length > 0 && (
                    <ul className="service-features">
                      {features.map((feat, i) => (
                        <li key={i}>
                          <CheckIcon />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <a href="/#contact" className="service-cta">
                    Request This Package
                    <i className="fas fa-arrow-right" aria-hidden="true" />
                  </a>
                </article>
              );
            })}
          </div>
        )}

        {/* FAQ Section */}
        {faqs.length > 0 && (
          <div className="services-faq-section">
            <div className="section-title">
              <h2>Frequently Asked Questions</h2>
            </div>

            <div className="faq-list">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.id ?? idx}
                    className={`faq-item ${isOpen ? "is-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                    >
                      <span className="faq-q-text">{faq.question}</span>
                      <span className="faq-chevron" aria-hidden="true">
                        <i className="fas fa-chevron-down" />
                      </span>
                    </button>
                    <div className="faq-answer-wrap">
                      <div className="faq-answer-inner">
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom CTA banner */}
        <div className="services-cta-banner">
          <div>
            <h3>Have a custom project in mind?</h3>
            <p>
              Send over the details and I'll get back with a tailored quote and
              timeline.
            </p>
          </div>
          <a href="/#contact" className="btn services-cta-banner-btn">
            Start a Conversation
            <i className="fas fa-paper-plane" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default Services;