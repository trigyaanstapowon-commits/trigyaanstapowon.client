import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      {/* Decorative background */}
      <div className="footer-glow" aria-hidden="true" />

      <div className="container footer-container">
        {/* ================= CTA ================= */}
        <section className="footer-cta">
          <div className="footer-cta-content">
            <span className="footer-cta-eyebrow">YOUR JOURNEY STARTS HERE</span>
            <h3>Ready to begin?</h3>
            <p>
              Take the first step toward greater self-understanding — book a
              discovery call with TharaSachin MMJ.
            </p>
          </div>

          <Link to="/book" className="footer-cta-btn">
            Book discovery call
            <i className="bi bi-arrow-up-right" aria-hidden="true" />
          </Link>
        </section>

        {/* ================= MAIN FOOTER ================= */}
        <div className="footer-main">
          {/* BRAND */}
          <div className="footer-brand-column">
            <Link
              to="/"
              className="footer-brand"
              aria-label="Trigyaans Tapowon Home"
            >
              <span className="footer-logo-wrap">
                <img
                  src="/brand-logo.webp"
                  alt="Trigyaans Tapowon"
                  className="footer-logo"
                />
              </span>

              <span className="footer-brand-text">
                <span className="footer-name">TRIGYAANS</span>
                <span className="footer-sub">TAPOWON</span>
              </span>
            </Link>

            <p className="footer-tagline">
              A consciousness practice and personal-development journey —
              guiding you inward, so you can move forward with clarity.
            </p>

            <div className="footer-badge">
              <span className="badge-dot" />
              Crafted with intention in Banglore
            </div>
          </div>

          {/* EXPLORE */}
          <div className="footer-col">
            <h6>Explore</h6>
            <ul className="footer-links">
              <li><a href="/#method">The Method</a></li>
              <li><a href="/#guide">Your Guide</a></li>
              <li><a href="/#stories">Stories</a></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><a href="/#faq">FAQs</a></li>
            </ul>
          </div>

          {/* INFORMATION */}
          <div className="footer-col">
            <h6>Information</h6>
            <ul className="footer-links">
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/refund">Refund Policy</Link></li>
              <li><Link to="/blog">Journal</Link></li>
            </ul>
          </div>

          {/* CONTACT */}
          <div className="footer-col">
            <h6>Get in touch</h6>
            <ul className="footer-links footer-contact">
              <li>
                <a href="mailto:trigyaanstapowon@gmail.com">
                  <span className="footer-contact-icon">
                    <i className="bi bi-envelope" aria-hidden="true" />
                  </span>
                  <span>trigyaanstapowon@gmail.com</span>
                </a>
              </li>

              <li>
                <div className="footer-contact-static">
                  <span className="footer-contact-icon">
                    <i className="bi bi-clock" aria-hidden="true" />
                  </span>
                  <span>Mon–Sat · 10am to 6pm IST</span>
                </div>
              </li>

              <li>
                <div className="footer-contact-static">
                  <span className="footer-contact-icon">
                    <i className="bi bi-chat-dots" aria-hidden="true" />
                  </span>
                  <span>Response within 24 hours</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* ================= DISCLAIMER ================= */}
        <div className="footer-disclaimer-wrap">
          <div className="footer-disclaimer-icon">
            <i className="bi bi-info-circle" aria-hidden="true" />
          </div>

          <p className="footer-disclaimer">
            <strong>Please note:</strong> Trigyaans Tapowon is a consciousness
            practice and personal-development programme. It is not medical care,
            diagnosis, or treatment, and does not replace professional medical
            guidance. Individual experiences vary and no outcomes are guaranteed.
            If you are under professional care, please continue as advised.
            For adults 18+ only.
          </p>
        </div>

        {/* ================= BOTTOM BAR ================= */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <span>© {year} Trigyaans Tapowon.</span>
            <span className="footer-bottom-divider" />
            <a
              href="https://nandisoftechsolutions.in"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-rights-link"
              title="Nandi Softech Solutions"
            >
              All rights reserved.
            </a>
          </div>

          <div className="footer-bottom-right">
            <Link
              to="/admin/login"
              className="footer-admin-link"
              title="Administrator login"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}