import React from 'react';

function Hero({ profile }) {
  if (!profile) return null;

  const heroImage =
    profile.hero_image ||
    'https://via.placeholder.com/500x500?text=Developer';

  return (
    <section id="home">
      <div className="container">
        {/* Left: Text content */}
        <div className="hero-content">
          <h1>
            Hi, I'm <span>{profile.name || 'Developer'}</span>
            <br />
            {profile.title || 'Full Stack Developer'}
          </h1>

          {profile.hero_description ? (
            <div
              className="hero-description"
              dangerouslySetInnerHTML={{ __html: profile.hero_description }}
            />
          ) : (
            <p>
              Building scalable, secure and modern web applications with Python,
              Django, Django REST Framework and React.js.
            </p>
          )}

          <div className="hero-btns">
            <a href="#projects" className="btn">
              View Projects
            </a>
            <a href="#contact" className="btn btn-outline">
              Contact Me
            </a>
          </div>
        </div>

        {/* Right: Smaller circular portrait */}
        <div className="hero-visual">
          <div className="hero-image-frame">
            {/* Ambient glow orbs behind */}
            <span className="hero-aura hero-aura-1" aria-hidden="true" />
            <span className="hero-aura hero-aura-2" aria-hidden="true" />
            <span className="hero-aura hero-aura-3" aria-hidden="true" />

            {/* Rotating conic ring */}
            <span className="hero-ring" aria-hidden="true" />

            {/* Circular portrait */}
            <div className="hero-image">
              <img src={heroImage} alt={profile.name || 'Portrait'} />
              <span className="hero-image-sheen" aria-hidden="true" />
            </div>

            {/* Floating Status Badge only */}
            <div className="hero-badge hero-badge-status">
              <span className="status-pulse" />
              <span>Available for Projects</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;