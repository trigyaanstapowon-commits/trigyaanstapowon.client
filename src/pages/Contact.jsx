import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import './Contact.css';

/* -------------------------------------------------------------------------- */
/* API BASE                                                                    */
/* -------------------------------------------------------------------------- */
const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

/* -------------------------------------------------------------------------- */
/* CONTACT INFO — no address, more useful info                                */
/* -------------------------------------------------------------------------- */
const contactMethods = [
  {
    icon: 'bi-envelope',
    title: 'Email',
    value: 'trigyaanstapowon@gmail.com',
    href: 'mailto:trigyaanstapowon@gmail.com',
  },
  {
    icon: 'bi-clock',
    title: 'Working hours',
    value: 'Mon–Sat · 10am to 6pm IST',
    href: null,
  },
  {
    icon: 'bi-chat-dots',
    title: 'Response time',
    value: 'Usually within 24 hours',
    href: null,
  },
];

const subjects = [
  { value: 'general', label: 'General enquiry' },
  { value: 'programme', label: 'About the programme' },
  { value: 'payment', label: 'Payment or booking' },
  { value: 'support', label: 'Support needed' },
  { value: 'other', label: 'Something else' },
];

const initialForm = {
  name: '',
  email: '',
  phone: '',
  subject: 'general',
  message: '',
};

/* -------------------------------------------------------------------------- */
/* COMPONENT                                                                   */
/* -------------------------------------------------------------------------- */
export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const update = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  async function submit(e) {
    e.preventDefault();
    setError('');

    /* Client-side validation */
    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (form.message.trim().length < 10) {
      setError('Please share a message of at least 10 characters.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          subject: form.subject,
          message: form.message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Could not send your message.');
      }

      setStatus('success');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setStatus('idle');
    }
  }

  const isBusy = status === 'loading';

  const resetForm = () => {
    setForm(initialForm);
    setError('');
    setStatus('idle');
  };

  return (
    <>
      <Navbar />

      <main className="contact-page">
        {/* ============================== HERO ============================== */}
        <section className="ct-hero">
          <div className="ct-hero-glow" aria-hidden="true" />

          <div className="container">
            <div className="row align-items-center g-4 g-lg-5 ct-hero-row">
              {/* LEFT — Hero content */}
              <div className="col-lg-7">
                <div className="ct-hero-content">
                  <div className="eyebrow">
                    <span />
                    GET IN TOUCH
                  </div>

                  <h1>
                    Have a question?
                    <br />
                    <em>We are here to help.</em>
                  </h1>

                  <p className="ct-hero-lead">
                    Whether you are curious about the programme, have a payment
                    question, or simply want to talk — write to us. Every
                    message is read personally.
                  </p>

                  <div className="ct-hero-note">
                    <span className="ct-hero-note-icon">
                      <i className="bi bi-chat-heart" aria-hidden="true" />
                    </span>
                    <span>We would be happy to hear from you.</span>
                  </div>
                </div>
              </div>

              {/* RIGHT — Square logo */}
              <div className="col-lg-5">
                <div className="ct-hero-logo-area">
                  <div className="ct-hero-logo-frame">
                    <div className="ct-hero-logo-inner">
                      <img
                        src="/brand-logo.webp"
                        alt="Trigyaans Tapowon logo"
                        className="ct-hero-logo"
                        loading="eager"
                      />
                    </div>
                    <span className="ct-logo-decoration ct-logo-decoration-one" />
                    <span className="ct-logo-decoration ct-logo-decoration-two" />
                  </div>

                  <p className="ct-logo-caption">
                    <span />
                    TRIGYAANS TAPOWON
                    <span />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================ MAIN LAYOUT ======================== */}
        <section className="ct-main">
          <div className="container">
            <div className="row g-4 g-xl-5">
              {/* LEFT — Contact form */}
              <div className="col-lg-7">
                {status === 'success' ? (
                  <div className="ct-success">
                    <div className="ct-success-icon">
                      <i className="bi bi-check-lg" aria-hidden="true" />
                    </div>

                    <h2>Message received</h2>

                    <p>
                      Thank you for reaching out. We will get back to you
                      within 24 hours at <strong>{form.email}</strong>.
                    </p>

                    <div className="ct-success-actions">
                      <button
                        type="button"
                        className="ct-btn-primary"
                        onClick={resetForm}
                      >
                        Send another message
                      </button>

                      <Link to="/" className="ct-btn-secondary">
                        Return home
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="ct-form-card">
                    <SectionHeading
                      centered={false}
                      eyebrow="SEND A MESSAGE"
                      title="Write to us."
                      text="Fill in your details and we will get back to you within 24 hours."
                    />

                    <form
                      onSubmit={submit}
                      className="ct-form"
                      noValidate
                    >
                      {/* Name and email */}
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="ct-field">
                            <span className="ct-label">Full name *</span>

                            <input
                              type="text"
                              name="name"
                              value={form.name}
                              onChange={update}
                              required
                              minLength={2}
                              maxLength={80}
                              placeholder="Your name"
                              autoComplete="name"
                              disabled={isBusy}
                            />
                          </label>
                        </div>

                        <div className="col-md-6">
                          <label className="ct-field">
                            <span className="ct-label">
                              Email address *
                            </span>

                            <input
                              type="email"
                              name="email"
                              value={form.email}
                              onChange={update}
                              required
                              maxLength={120}
                              placeholder="you@example.com"
                              autoComplete="email"
                              disabled={isBusy}
                            />
                          </label>
                        </div>
                      </div>

                      {/* Phone and subject */}
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="ct-field">
                            <span className="ct-label">
                              Phone{' '}
                              <span className="ct-optional">
                                (optional)
                              </span>
                            </span>

                            <input
                              type="tel"
                              name="phone"
                              value={form.phone}
                              onChange={update}
                              placeholder="+91 98765 43210"
                              autoComplete="tel"
                              disabled={isBusy}
                            />
                          </label>
                        </div>

                        <div className="col-md-6">
                          <label className="ct-field">
                            <span className="ct-label">Subject</span>

                            <select
                              name="subject"
                              value={form.subject}
                              onChange={update}
                              disabled={isBusy}
                            >
                              {subjects.map((subject) => (
                                <option
                                  key={subject.value}
                                  value={subject.value}
                                >
                                  {subject.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>

                      {/* Message */}
                      <label className="ct-field">
                        <span className="ct-label">Message *</span>

                        <textarea
                          name="message"
                          value={form.message}
                          onChange={update}
                          required
                          rows={5}
                          minLength={10}
                          maxLength={2000}
                          placeholder="Share what's on your mind…"
                          disabled={isBusy}
                        />

                        <small className="ct-char-count">
                          {form.message.length} / 2000
                        </small>
                      </label>

                      {/* Error message */}
                      {error && (
                        <div className="ct-error" role="alert">
                          <i
                            className="bi bi-exclamation-circle"
                            aria-hidden="true"
                          />
                          <span>{error}</span>
                        </div>
                      )}

                      {/* Submit */}
                      <button
                        type="submit"
                        className="ct-btn-primary ct-btn-full"
                        disabled={isBusy}
                      >
                        {isBusy ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              role="status"
                              aria-hidden="true"
                            />
                            Sending…
                          </>
                        ) : (
                          <>
                            Send message
                            <i
                              className="bi bi-arrow-right ms-2"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </button>

                      <p className="ct-form-note">
                        <i className="bi bi-lock" aria-hidden="true" />
                        Your details are used only to respond to this enquiry.
                      </p>
                    </form>
                  </div>
                )}
              </div>

              {/* RIGHT — Contact information */}
              <div className="col-lg-5">
                <div className="ct-info-card">
                  <h3>Other ways to reach us</h3>

                  <p className="ct-info-lead">
                    Prefer a different channel? Here are the best ways to get
                    in touch.
                  </p>

                  <div className="ct-info-list">
                    {contactMethods.map((method) => (
                      <div className="ct-info-item" key={method.title}>
                        <div className="ct-info-icon">
                          <i
                            className={`bi ${method.icon}`}
                            aria-hidden="true"
                          />
                        </div>

                        <div className="ct-info-details">
                          <div className="ct-info-title">
                            {method.title}
                          </div>

                          {method.href ? (
                            <a
                              href={method.href}
                              className="ct-info-value"
                            >
                              {method.value}
                            </a>
                          ) : (
                            <div className="ct-info-value">
                              {method.value}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="ct-info-divider" />

                  <div className="ct-info-cta">
                    <p>Ready to explore the method?</p>

                    <Link
                      to="/book"
                      className="ct-btn-primary ct-btn-full"
                    >
                      Book a discovery call · ₹199
                      <i
                        className="bi bi-arrow-up-right ms-2"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>

                {/* Quote card */}
                <div className="ct-quote-card">
                  <i className="bi bi-quote" aria-hidden="true" />

                  <p>
                    "Every message is read personally — you are never just a
                    form submission to us."
                  </p>

                  <span>— Trigyaans Tapowon team</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================ FAQ SHORTCUT ====================== */}
        <section className="ct-help">
          <div className="container">
            <div className="ct-help-card">
              <div className="ct-help-content">
                <h3>Looking for quick answers?</h3>

                <p>
                  Many common questions about the programme, pricing, and
                  process are already answered on our FAQ section.
                </p>
              </div>

              <Link to="/#faq" className="ct-btn-secondary">
                Read FAQs
                <i
                  className="bi bi-arrow-up-right ms-2"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}