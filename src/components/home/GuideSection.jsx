import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from '../SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import { images } from '../../data/siteContent.js';
import './GuideSection.css';

/* -------------------------------------------------------------------------- */
/*  CERTIFICATES — all 9 images                                               */
/* -------------------------------------------------------------------------- */
const CERTIFICATES = [
  {
    title: 'All India Women Achievers recognition - 2026',
    image: '/images/certificates/AIWAA%20Certificate%20of%20Recognition.png',
  },
  {
    title: '"AIWAA" - The dream trophy of pride',
    image: '/images/certificates/AIIWAA%20Black%20and%20Gold%20Award%20Trophy.png',
  },
  {
    title: '"Thara Sachin" - proudly recognised as "Changemaker of India"',
    image: '/images/certificates/Change%20Maker%20India%20Certificate.png',
  },
  {
    title: '"Thara Sachin" - "Prestigious World Record Achiever',
    image: '/images/certificates/Elegant%20World%20Record%20Achievement%20Certificate.png',
  },
  {
    title: '"Thara Sachin" - She Inspires Global Achievement Award winner',
    image: '/images/certificates/She%20Inspire%20Global%20Women%20Awards%20Plaque.png',
  },
  {
    title: '"Bharat Glory Awards" recognises "Thara Sachin" as the "Outstanding Internationally certified Spiritual Master of the year"',
    image: '/images/certificates/certificate1.jpeg',
  },
  {
    title: '"Bharat Glory Awards" has certified "Thara Sachin"\'s Visionary skills and exemplary guidance',
    image: '/images/certificates/certificate2.jpeg',
  },
  {
    title: '"Thara Sachin" - Felicitated by Iconic TV show ("Kyunki saas bhi kabhi bahu thi") Bollywood actress Apara Mehta ji at SheInspire Awards',
    image: '/images/certificates/issuecertificate.jpeg',
  },
  {
    title: '"Thara Sachin" - Moment of Pride captured on India\'s Prestigious only merit-based award platform by Twell media',
    image: '/images/certificates/_NRN0707_resized.jpg.jpeg',
  },
];

/* -------------------------------------------------------------------------- */
/*  CREDENTIALS — certifications list                                         */
/* -------------------------------------------------------------------------- */
const CREDENTIALS = [
  { icon: 'bi-patch-check-fill', text: 'Certified Reiki Grand Master' },
  { icon: 'bi-patch-check-fill', text: 'Certified Pranic Healer' },
  { icon: 'bi-patch-check-fill', text: 'Certified Magnified Healer' },
  { icon: 'bi-patch-check-fill', text: 'Internationally Certified Advanced Theta Healer' },
  { icon: 'bi-trophy-fill', text: 'All India Women Achiever Award Winner' },
  { icon: 'bi-globe2', text: 'World Record Achiever in Spiritual Transformations' },
  { icon: 'bi-star-fill', text: 'Change Maker India Award Winner' },
];

/* -------------------------------------------------------------------------- */
/*  STATS — highlight numbers                                                 */
/* -------------------------------------------------------------------------- */
const STATS = [
  { value: '19+', label: 'Years of Expertise' },
  { value: '11,000+', label: 'Lives Transformed' },
  { value: '100+', label: 'Lineages Mastered' },
];

export default function GuideSection() {
  const [activeCert, setActiveCert] = useState(null);

  /* Lock body scroll when modal is open */
  useEffect(() => {
    document.body.style.overflow = activeCert ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeCert]);

  /* Close modal with Escape */
  useEffect(() => {
    if (!activeCert) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCert]);

  return (
    <>
      <section className="guide-section section-pad" id="guide">
        <div className="container">
          <div className="row align-items-center gy-5">
            {/* ==================== PORTRAIT ==================== */}
            <div className="col-lg-5">
              <Reveal>
                <div className="portrait-wrap">
                  <img
                    src={images.portrait}
                    alt="Portrait of TharaSachin MMJ"
                    className="portrait-img"
                  />
                  <div className="portrait-tag">YOUR GUIDE</div>
                  <div className="portrait-glow" aria-hidden="true" />
                </div>
              </Reveal>

              {/* Stats under portrait */}
              <Reveal delay={120}>
                <div className="guide-stats">
                  {STATS.map((stat) => (
                    <div className="guide-stat" key={stat.label}>
                      <span className="guide-stat-value">{stat.value}</span>
                      <span className="guide-stat-label">{stat.label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* ==================== CONTENT ==================== */}
            <div className="col-lg-7 ps-lg-5">
              <Reveal delay={100}>
                <SectionHeading
                  centered={false}
                  eyebrow="MEET YOUR GUIDE"
                  title="TharaSachin MMJ."
                  text="Master Healer · Trigyojas Architect · 19+ years of practice."
                />
              </Reveal>

              <Reveal delay={150}>
                <p className="guide-intro">
                  <mark className="guide-highlight">19 years of solid expertise</mark>{' '}
                  in holistic healing and spiritual teachings. She has transformed{' '}
                  <strong>11,000+ lives</strong> through Trigyaans Tapowon's various
                  healing programs.
                </p>
                <p>
                  Chronic illness, broken relationships, financial stagnation,
                  overcoming depression and anxiety — she didn't find answers in any
                  single modality. She found them by going deeper than all of them.
                </p>
                <p>
                  After mastering <strong>100+ lineages</strong>, she has built the{' '}
                  <strong>Trigyojas system</strong> — the one and only sequenced
                  Root-cause Shift Consciousness method.
                </p>
              </Reveal>

              {/* ==================== CREDENTIALS ==================== */}
              <Reveal delay={170}>
                <div className="credentials-block">
                  <div className="credentials-heading-wrap">
                    <i className="bi bi-award-fill" aria-hidden="true" />
                    <h3 className="credentials-heading-title">
                      CERTIFICATIONS & RECOGNITION
                    </h3>
                  </div>
                  <ul className="credentials-list">
                    {CREDENTIALS.map((item) => (
                      <li key={item.text} className="credential-item">
                        <i className={`bi ${item.icon}`} aria-hidden="true" />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              {/* ==================== CERTIFICATES ==================== */}
              <Reveal delay={180}>
                <div className="certificates-block">
                  <div className="certificates-heading">
                    <span className="certificates-eyebrow">
                      <i className="bi bi-award" aria-hidden="true" />
                      AWARD GALLERY
                    </span>
                    <span className="certificates-hint">
                      Click any to view full size
                    </span>
                  </div>

                  <div className="certificates-strip">
                    {CERTIFICATES.map((cert) => (
                      <button
                        key={cert.title}
                        type="button"
                        className="certificate-badge"
                        onClick={() => setActiveCert(cert)}
                        title={cert.title}
                      >
                        <div className="certificate-img-wrap">
                          <img
                            src={cert.image}
                            alt={cert.title}
                            loading="lazy"
                          />
                          <div className="certificate-overlay">
                            <i
                              className="bi bi-arrows-fullscreen"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                        <span className="certificate-label">{cert.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={200}>
                <blockquote className="guide-quote">
                  "The first step is to understand where you are, what you need,
                  and whether this approach is a fit."
                </blockquote>
                <Link to="/book" className="text-link">
                  Get to know the method
                  <i className="bi bi-arrow-up-right ms-1" aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CERTIFICATE LIGHTBOX ==================== */}
      {activeCert && (
        <div
          className="certificate-modal"
          onClick={() => setActiveCert(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Certificate: ${activeCert.title}`}
        >
          <button
            className="certificate-modal-close"
            onClick={() => setActiveCert(null)}
            aria-label="Close certificate"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>

          <div
            className="certificate-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeCert.image}
              alt={activeCert.title}
              className="certificate-modal-img"
            />
            <div className="certificate-modal-footer">
              <span className="certificate-modal-title">
                {activeCert.title}
              </span>
              <span className="certificate-modal-sub">
                TharaSachin MMJ · Trigyaans Tapowon
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}