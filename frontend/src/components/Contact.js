import React, { useState } from 'react';
import axios from 'axios';

const API_BASE =
  process.env.REACT_APP_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

function Contact({ profile, socials = [] }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    setSending(true);
    setStatus(null);

    try {
      const res = await axios.post(`${API_BASE}/api/contact/`, formData);

      setStatus({
        type: 'success',
        message:
          res.data?.success ||
          'Your message has been sent successfully!',
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      if (error.response?.status === 429) {
        setStatus({
          type: 'danger',
          message: 'Too many requests. Please wait a moment and try again.',
        });
      } else {
        const msg =
          error.response?.data?.error ||
          'Failed to send message. Please try again.';
        setStatus({ type: 'danger', message: msg });
      }
    } finally {
      setSending(false);
    }
  };

  if (!profile) return null;

  return (
    <section id="contact">
      <div className="container">
        <div className="section-title">
          <h2>Contact Me</h2>
        </div>

        <div className="contact-container">
          <div className="contact-info">
            <h3>Get In Touch</h3>

            <div className="contact-details">
              <div className="contact-item">
                <div className="contact-icon">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <div>
                  <h4>Location</h4>
                  <p>{profile.location}</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <i className="fas fa-envelope"></i>
                </div>
                <div>
                  <h4>Email</h4>
                  <p>{profile.email}</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <i className="fas fa-phone"></i>
                </div>
                <div>
                  <h4>Call</h4>
                  <p>{profile.phone}</p>
                </div>
              </div>
            </div>

            <div className="social-links">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  className="social-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  <i className={`fab fa-${social.platform}`}></i>
                </a>
              ))}
            </div>
          </div>

          <div className="contact-form">
            {status && (
              <div className={`alert alert-${status.type}`}>
                {status.message}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Name"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  placeholder="Email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <input
                  type="text"
                  placeholder="Subject"
                  required
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <textarea
                  placeholder="Message"
                  required
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                ></textarea>
              </div>

              <button type="submit" className="btn" disabled={sending}>
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
