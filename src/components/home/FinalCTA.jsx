import React from 'react';
import { Link } from 'react-router-dom';
import './FinalCTA.css';

export default function FinalCTA() {
  return (
    <section className="final-cta">
      <div className="final-cta-glow" aria-hidden="true" />
      <div className="container text-center">
        <div className="eyebrow justify-content-center">
          <span /> BEGIN WITH A CONVERSATION
        </div>
        <h2>
          Make space for a
          <br />
          <em>different perspective.</em>
        </h2>
        <p>
          Explore the Trigyojas method with no pressure and no obligation to enrol.
        </p>
        <Link to="/book" className="btn-final-cta">
          Book your 45-minute call · ₹199
          <i className="bi bi-arrow-up-right ms-2" aria-hidden="true" />
        </Link>
        <div className="final-meta">
          45-minute conversation <i className="bi bi-dot" aria-hidden="true" />
          Adults 18+ <i className="bi bi-dot" aria-hidden="true" />
          Individual experiences vary
        </div>
      </div>
    </section>
  );
}