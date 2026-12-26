import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import './ProjectDetail.css';

function ProjectDetail({ projects = [] }) {
  const { id } = useParams();
  const project = projects.find((p) => String(p.id) === String(id));

  /* ---------- Unified image list (cover + gallery) ---------- */
  const galleryImages = project?.gallery_images || [];
  const allImages = [
    ...(project?.image
      ? [{ image: project.image, title: `${project.title} — Cover` }]
      : []),
    ...galleryImages.map((g, idx) => ({
      image: g.image,
      title: `${project?.title || 'Project'} — Image ${idx + 1}`,
    })),
  ];

  /* ---------- Carousel + lightbox state ---------- */
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    window.scrollTo(0, 0);
    const timer = setTimeout(() => Prism.highlightAll(), 100);
    return () => clearTimeout(timer);
  }, [project]);

  const showPrev = useCallback(() => {
    if (allImages.length < 2) return;
    setActiveIndex((i) => (i - 1 + allImages.length) % allImages.length);
  }, [allImages.length]);

  const showNext = useCallback(() => {
    if (allImages.length < 2) return;
    setActiveIndex((i) => (i + 1) % allImages.length);
  }, [allImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen, showPrev, showNext]);

  if (!project) {
    return (
      <div className="container pd-notfound">
        <h2>Project not found</h2>
        <Link to="/" className="btn">Go Back Home</Link>
      </div>
    );
  }

  const currentImage = allImages[activeIndex];

  return (
    <div className="page-fade-in pd-page">
      <section className="pd-section">
        <div className="container">
          <Link to="/" className="pd-back-btn">
            <i className="fas fa-arrow-left" aria-hidden="true" />
            Back to Portfolio
          </Link>

          <div className="pd-grid">
            {/* ================= LEFT: SINGLE-IMAGE CAROUSEL ================= */}
            <div className="pd-visuals">
              {allImages.length > 0 && (
                <div className="pd-carousel">
                  <div className="pd-carousel-card">
                    <button
                      type="button"
                      className="pd-carousel-image-btn"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="Expand image"
                    >
                      {allImages.map((img, idx) => (
                        <div
                          key={`${img.image}-${idx}`}
                          className={`pd-carousel-slide ${
                            idx === activeIndex ? 'is-active' : ''
                          }`}
                        >
                          {/* Blurred backdrop fills letterbox area */}
                          <span
                            className="pd-slide-backdrop"
                            style={{ backgroundImage: `url(${img.image})` }}
                            aria-hidden="true"
                          />
                          {/* Actual image — contained, never cropped */}
                          <img
                            className="pd-slide-img"
                            src={img.image}
                            alt={img.title}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                          />
                        </div>
                      ))}

                      <span className="pd-expand-hint">
                        <i className="fas fa-expand" aria-hidden="true" />
                        Click to expand
                      </span>
                    </button>

                    {allImages.length > 1 && (
                      <button
                        type="button"
                        className="pd-carousel-arrow left"
                        onClick={(e) => {
                          e.stopPropagation();
                          showPrev();
                        }}
                        aria-label="Previous image"
                      >
                        <i className="fas fa-chevron-left" />
                      </button>
                    )}

                    {allImages.length > 1 && (
                      <button
                        type="button"
                        className="pd-carousel-arrow right"
                        onClick={(e) => {
                          e.stopPropagation();
                          showNext();
                        }}
                        aria-label="Next image"
                      >
                        <i className="fas fa-chevron-right" />
                      </button>
                    )}

                    {allImages.length > 1 && (
                      <span className="pd-carousel-counter">
                        {activeIndex + 1} / {allImages.length}
                      </span>
                    )}
                  </div>

                  {allImages.length > 1 && (
                    <div
                      className="pd-carousel-dots"
                      role="tablist"
                      aria-label="Image navigation"
                    >
                      {allImages.map((_, idx) => (
                        <button
                          type="button"
                          key={idx}
                          role="tab"
                          aria-selected={idx === activeIndex}
                          className={`pd-carousel-dot ${
                            idx === activeIndex ? 'is-active' : ''
                          }`}
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Show image ${idx + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ================= RIGHT: INFO ================= */}
            <div className="pd-info">
              <h1 className="pd-title">{project.title}</h1>

              <div className="pd-actions">
                {project.demo_link && (
                  <a
                    href={project.demo_link}
                    className="btn"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="fas fa-external-link-alt" aria-hidden="true" />
                    Live Demo
                  </a>
                )}
                {project.source_link && (
                  <a
                    href={project.source_link}
                    className="btn btn-outline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="fab fa-github" aria-hidden="true" />
                    Source Code
                  </a>
                )}
              </div>

              <div className="pd-block">
                <h3>Technologies Used</h3>
                <div className="project-tags pd-tags">
                  {project.tags_list && project.tags_list.length > 0 ? (
                    project.tags_list.map((tag, index) => (
                      <span key={index} className="project-tag">
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="project-tag">No tags</span>
                  )}
                </div>
              </div>

              <div className="pd-block">
                <h3>Overview</h3>
                <div
                  className="rich-text-content pd-overview"
                  dangerouslySetInnerHTML={{ __html: project.description }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LIGHTBOX MODAL ================= */}
      {lightboxOpen && currentImage && (
        <div
          className="pd-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="pd-lightbox-close"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            aria-label="Close preview"
          >
            <i className="fas fa-times" />
          </button>

          {allImages.length > 1 && (
            <button
              type="button"
              className="pd-lightbox-nav prev"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Previous image"
            >
              <i className="fas fa-chevron-left" />
            </button>
          )}

          <div
            className="pd-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              key={`${currentImage.image}-${activeIndex}`}
              src={currentImage.image}
              alt={currentImage.title}
            />
            <div className="pd-lightbox-caption">
              <span>{currentImage.title}</span>
              <em>
                {activeIndex + 1} / {allImages.length}
              </em>
            </div>
          </div>

          {allImages.length > 1 && (
            <button
              type="button"
              className="pd-lightbox-nav next"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
            >
              <i className="fas fa-chevron-right" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ProjectDetail;