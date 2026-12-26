import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ProjectDetail from './components/ProjectDetail';
import Services from './components/Services';
import ChatBot from './components/ChatBot';

const API_BASE =
  process.env.REACT_APP_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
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
      <ScrollToTop />
      <Navbar />
      <ChatBot />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero profile={data.profile} />
              <About profile={data.profile} />
              <Experience experiences={data.experiences || []} />
              <Skills categories={data.skill_categories || []} />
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
