import React, { useState } from 'react';

function About({ profile }) {
  const [expanded, setExpanded] = useState(false);

  if (!profile) return null;

  // Convert CKEditor HTML into clean text paragraphs
  const rawHtml = profile.about_description_1 || '';
  const plainText = rawHtml
    .replace(/<[^>]+>/g, '\n')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  const paragraphs =
    plainText.length > 0
      ? plainText
      : ['Full Stack Developer focused on building scalable, secure web applications.'];

  const previewCount = 2;
  const visibleParagraphs = expanded ? paragraphs : paragraphs.slice(0, previewCount);
  const hasMore = paragraphs.length > previewCount;

  return (
    <section id="about">
      <div className="container">
        <div className="section-title">
          <h2>About Me</h2>
        </div>

        <div className="about-content">
          {/* Fixed Aspect-Ratio Image */}
          <div className="about-image">
            {profile.about_image && (
              <img
                src={profile.about_image}
                alt={profile.name || 'About'}
                loading="lazy"
              />
            )}
          </div>

          {/* Right Column: Text + See More + Details */}
          <div className="about-text">
            <div className="rich-text-content">
              {visibleParagraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            {hasMore && (
              <button
                type="button"
                className="about-toggle-btn"
                onClick={() => setExpanded(prev => !prev)}
              >
                {expanded ? 'See Less ▲' : 'See More ▼'}
              </button>
            )}

            <div className="about-details">
              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-user"></i>
                </div>
                <div>
                  <strong>Name:</strong>
                  <p>{profile.name}</p>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-envelope"></i>
                </div>
                <div>
                  <strong>Email:</strong>
                  <p>{profile.email}</p>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <div>
                  <strong>Location:</strong>
                  <p>{profile.location}</p>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                <div>
                  <strong>Education:</strong>
                  <p>{profile.education}</p>
                </div>
              </div>
            </div>

            {profile.resume_file && (
              <a
                href={profile.resume_file}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{ marginTop: '24px' }}
              >
                Download CV
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;