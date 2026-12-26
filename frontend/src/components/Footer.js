import React, { useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const HEADER_OFFSET = 90;

function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }, []);

  const handleSectionClick = (e, sectionId) => {
    e.preventDefault();

    if (location.pathname === '/') {
      scrollToSection(sectionId);
      window.history.replaceState(null, '', `/#${sectionId}`);
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <footer>
      <div className="container">
        <div className="footer-content">
          <ul className="footer-links">
            <li>
              <a href="/#home" onClick={(e) => handleSectionClick(e, 'home')}>
                Home
              </a>
            </li>
            <li>
              <a href="/#about" onClick={(e) => handleSectionClick(e, 'about')}>
                About
              </a>
            </li>
            <li>
              <a href="/#skills" onClick={(e) => handleSectionClick(e, 'skills')}>
                Skills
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
                href="/#projects"
                onClick={(e) => handleSectionClick(e, 'projects')}
              >
                Projects
              </a>
            </li>
            <li>
              <Link to="/services">Services</Link>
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

          <p className="copyright">
            © {new Date().getFullYear()} Rajesh Kumar. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
