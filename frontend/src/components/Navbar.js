import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const HEADER_OFFSET = 82; // 76px header + 6px breathing room

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  /* ---------- theme ---------- */
  useEffect(() => {
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.body.classList.add('dark-mode');
    }
  }, []);

  /* ---------- header shrink on scroll ---------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ---------- scroll helper ---------- */
  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y =
      el.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }, []);

  /* ---------- scroll after route change / hash change ---------- */
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const id = location.hash.replace('#', '');
      // wait for route sections to mount
      const timer = setTimeout(() => scrollToSection(id), 120);
      return () => clearTimeout(timer);
    }
    if (location.pathname === '/services') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.hash, scrollToSection]);

  const closeMenu = () => setIsMenuOpen(false);
  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('portfolio-theme', 'light');
      setIsDarkMode(false);
    } else {
      document.body.classList.add('dark-mode');
      localStorage.setItem('portfolio-theme', 'dark');
      setIsDarkMode(true);
    }
  };

  /* ---------- nav link click handler ---------- */
  const handleSectionClick = (e, sectionId) => {
    e.preventDefault();
    closeMenu();

    // If we're already on the home route, scroll directly (smooth)
    if (location.pathname === '/') {
      scrollToSection(sectionId);
      // update URL hash without re-triggering jump
      window.history.replaceState(null, '', `/#${sectionId}`);
    } else {
      // Coming from /services -> go home with hash
      navigate(`/#${sectionId}`);
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    closeMenu();
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.replaceState(null, '', '/');
    } else {
      navigate('/');
    }
  };

  const isServices = location.pathname === '/services';

  return (
    <header id="header" className={scrolled ? 'header-scrolled' : ''}>
      <div className="container">
        <nav className="navbar">
          <Link to="/" className="logo" onClick={handleLogoClick}>
            Portfo<span>lio.</span>
          </Link>

          <div className="nav-right">
            <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`} id="nav-links">
              <li>
                <a
                  href="/#home"
                  onClick={(e) => handleSectionClick(e, 'home')}
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/#about"
                  onClick={(e) => handleSectionClick(e, 'about')}
                >
                  About
                </a>
              </li>
              <li>
                <a
                   href="/#experience"
                   onClick={(e) => handleSectionClick(e, 'experience')}
                >
                  Experience

                </a>
              </li>
              <li>
                <a
                  href="/#skills"
                  onClick={(e) => handleSectionClick(e, 'skills')}
                >
                  Skills
                </a>
              </li>
              <li>
                <Link
                  to="/services"
                  onClick={closeMenu}
                  className={isServices ? 'active' : ''}
                >
                  Services
                </Link>
              </li>
              <li>
                <a
                  href="/#projects"
                  onClick={(e) => handleSectionClick(e, 'projects')}
                >
                  Projects
                </a>
              </li>
              <li>
                <a
                  href="/#contact"
                  onClick={(e) => handleSectionClick(e, 'contact')}
                >
                  Contact
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={toggleTheme}
              className="theme-toggle"
              aria-label="Toggle Dark Mode"
            >
              <i className={isDarkMode ? 'fas fa-sun' : 'fas fa-moon'}></i>
            </button>

            <button
              type="button"
              className="menu-toggle"
              id="menu-toggle"
              onClick={toggleMenu}
              aria-label="Toggle Menu"
            >
              <i className={isMenuOpen ? 'fas fa-times' : 'fas fa-bars'}></i>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;