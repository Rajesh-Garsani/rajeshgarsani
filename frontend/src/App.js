import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ProjectDetail from './components/ProjectDetail';
import Services from './components/Services';
import ChatBot from './components/ChatBot';

const API_BASE =
  process.env.REACT_APP_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

const HEADER_OFFSET = 86;

function ScrollManager() {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    // 1. Navigating to a hash section on the home page (e.g. /#projects)
    if (location.pathname === '/' && location.hash) {
      const id = location.hash.replace('#', '');

      const scrollToHash = () => {
        const el = document.getElementById(id);
        if (!el) return false;
        const y =
          el.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        return true;
      };

      const raf = requestAnimationFrame(() => {
        if (!scrollToHash()) {
          setTimeout(scrollToHash, 150);
        }
      });

      // Re-align after images / fonts load so layout shift doesn't move target
      const t1 = setTimeout(scrollToHash, 450);
      const t2 = setTimeout(scrollToHash, 900);

      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    // 2. Browser Back button (POP) returning to home without hash
    if (location.pathname === '/' && navType === 'POP') {
      const savedY = sessionStorage.getItem('portfolio_scroll_y');
      if (savedY !== null) {
        const y = parseInt(savedY, 10);
        requestAnimationFrame(() => {
          window.scrollTo({ top: y, behavior: 'auto' });
        });
        const timer = setTimeout(() => {
          window.scrollTo({ top: y, behavior: 'auto' });
        }, 250);
        return () => clearTimeout(timer);
      }
    }

    // 3. Normal route change to a different page -> scroll to top
    if (location.pathname !== '/' || !location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash, navType]);

  return null;
}

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/portfolio-data/`)
      .then((res) => setData(res.data))
      .catch((err) => console.error('AxiosError:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px' }}>
        Loading...
      </div>
    );
  }

  if (!data || !data.profile) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px' }}>
        Failed to load portfolio data.
      </div>
    );
  }

  return (
    <Router>
      <ScrollManager />
      <Navbar />
      <ChatBot />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero profile={data.profile} />
              <About profile={data.profile} />
              <Skills categories={data.skill_categories || []} />
              <Experience experiences={data.experiences || []} />
              <Projects projects={data.projects || []} />
              <Contact profile={data.profile} socials={data.social_links || []} />
            </>
          }
        />

        <Route
          path="/project/:id"
          element={<ProjectDetail projects={data.projects || []} />}
        />

        <Route
          path="/services"
          element={
            <Services
              packages={data.packages || []}
              faqs={data.faqs || []}
            />
          }
        />
      </Routes>

      <Footer />
    </Router>
  );
}

export default App;
