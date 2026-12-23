import React from 'react';
import { Link } from 'react-router-dom';
import './HeroSection.css';

/* -------------------------------------------------------------------------- */
/*  SINGLE HERO IMAGE                                                         */
/* -------------------------------------------------------------------------- */
const HERO_IMAGE = '/hero/hero1.png';

export default function HeroSection() {
  return (
    <section className="hero-section hero-static">
      {/* ====== SUBTLE BACKGROUND ====== */}
      <div
        className="hero-bg-image"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        aria-hidden="true"
      />
      <div className="hero-bg-overlay" aria-hidden="true" />
      <div className="hero-bg-gradient" aria-hidden="true" />

      {/* ====== DECORATIVE GLOW ====== */}
      <div className="hero-bg-glow" aria-hidden="true" />
      <div className="hero-bg-glow-2" aria-hidden="true" />
      <div className="hero-bg-grid" aria-hidden="true" />

      {/* ====== MAIN CONTENT ====== */}
      <div className="container hero-container">
        <div className="row align-items-center gy-5">
          {/* ============ LEFT — STATIC IMAGE ============ */}
          <div className="col-lg-6 order-lg-1 order-2">
            <div className="hero-image-wrap">
              <img
                src={HERO_IMAGE}
                alt="Trigyaans Tapowon — a calm, guided practice"
                className="hero-image"
              />
            </div>
          </div>

          {/* ============ RIGHT — TEXT CONTENT ============ */}
          <div className="col-lg-6 order-lg-2 order-1">
            <div className="hero-copy">
              <div className="eyebrow hero-eyebrow">
                <span /> A CONVERSATION THAT STARTS WITH YOU
              </div>

              <h1 className="hero-title">
                <span className="hero-line">
                  <span>Go beyond the pattern.</span>
                </span>
                <span className="hero-line">
                  <em>Begin with clarity.</em>
                </span>
              </h1>

              <p className="hero-lead">
                A 45-minute discovery conversation with TharaSachin MMJ to
                explore what keeps returning in your life and understand whether
                the 60-day Trigyojas method may be right for you.
              </p>

              {/* Trust row */}
              <div className="hero-trust">
                <div
                  className="hero-trust-stars"
                  aria-label="5 out of 5 stars"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <i
                      key={n}
                      className="bi bi-star-fill"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="hero-trust-divider" aria-hidden="true">
                  ·
                </span>
                <span className="hero-trust-text">
                  <strong>120+</strong> discovery conversations booked
                </span>
              </div>

              {/* Actions */}
              <div className="hero-actions">
                <Link to="/book" className="btn-hero-primary">
                  Book my discovery call
                  <i
                    className="bi bi-arrow-up-right ms-2"
                    aria-hidden="true"
                  />
                </Link>
                <span className="price-note">
                  <strong>₹199</strong>
                  <del>₹2,999</del>
                </span>
              </div>

              {/* Assurance */}
              <div className="hero-assurance">
                <span>
                  <i className="bi bi-shield-check" aria-hidden="true" /> No
                  obligation to enrol
                </span>
                <span className="dot-sep" aria-hidden="true" />
                <span>Adults 18+</span>
                <span className="dot-sep" aria-hidden="true" />
                <span>
                  <i className="bi bi-clock-history" aria-hidden="true" /> 45
                  min
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}