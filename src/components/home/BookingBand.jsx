import React from 'react';
import { Link } from 'react-router-dom';
import './BookingBand.css';

export default function BookingBand() {
  return (
    <section className="booking-band">
      <div className="booking-band-glow" aria-hidden="true" />
      <div className="container">
        <div className="row align-items-center gy-4">
          <div className="col-lg-8">
            <div className="eyebrow light">
              <span /> YOUR FIRST STEP
            </div>
            <h2>
              One conversation.
              <br />
              <em>A clearer next step.</em>
            </h2>
            <p>
              A 45-minute discovery call to explore your situation, understand
              the method and assess fit — with no obligation to enrol.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end">
            <div className="band-price">
              ₹199 <small><del>₹2,999</del></small>
            </div>
            <Link to="/book" className="btn-band-cta">
              Book my discovery call
              <i className="bi bi-arrow-up-right ms-2" aria-hidden="true" />
            </Link>
            <small className="d-block mt-3 band-note">
              Secure payment link will be connected before launch.
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}