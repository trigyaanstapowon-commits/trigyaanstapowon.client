import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const closeMenu = () => setOpen(false);

  // Premium scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <nav
      className={`navbar navbar-expand-lg site-nav sticky-top ${
        scrolled ? 'is-scrolled' : ''
      }`}
    >
      <div className="container nav-container">
        {/* ================= BRAND LOCKUP ================= */}
        <Link
          className="navbar-brand brand-lockup"
          to="/"
          onClick={closeMenu}
          aria-label="Trigyaans Tapowon Home"
        >
          <span className="brand-logo-wrap">
            <img
              src="/brand-logo.webp"
              alt="Trigyaans Tapowon logo"
              className="brand-logo"
            />
          </span>

          <span className="brand-divider" aria-hidden="true" />

          <span className="brand-text">
            <span className="brand-name">TRIGYAANS</span>
            <span className="brand-sub">TAPOWON</span>
          </span>
        </Link>

        {/* ================= CUSTOM HAMBURGER ================= */}
        <button
          className={`navbar-toggler custom-toggler ${
            open ? 'is-active' : ''
          }`}
          type="button"
          aria-label={open ? 'Close navigation' : 'Toggle navigation'}
          aria-expanded={open}
          aria-controls="mainNavbar"
          onClick={() => setOpen(!open)}
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>

        {/* ================= NAV LINKS ================= */}
        <div
          id="mainNavbar"
          className={`collapse navbar-collapse ${open ? 'show' : ''}`}
        >
          <div className="navbar-nav ms-auto align-items-lg-center nav-links-wrap">
            {/* ABOUT PAGE */}
            <Link
              className="nav-link fancy-link"
              to="/about"
              onClick={closeMenu}
            >
              <span>About</span>
            </Link>

            {/* BLOG PAGE */}
            <Link
              className="nav-link fancy-link"
              to="/blog"
              onClick={closeMenu}
            >
              <span>Journal</span>
            </Link>

            {/* STORIES PAGE */}
            <Link
              className="nav-link fancy-link"
              to="/stories"
              onClick={closeMenu}
            >
              <span>Stories</span>
            </Link>

            {/* CONTACT PAGE */}
            <Link
              className="nav-link fancy-link"
              to="/contact"
              onClick={closeMenu}
            >
              <span>Contact</span>
            </Link>

            {/* BOOKING CTA */}
            <Link
              className="btn btn-gold-cta nav-cta"
              to="/book"
              onClick={closeMenu}
            >
              Book a discovery call
              <i
                className="bi bi-arrow-up-right ms-1"
                aria-hidden="true"
              ></i>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}