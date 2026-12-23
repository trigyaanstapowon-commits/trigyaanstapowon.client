import React from 'react';
import SectionHeading from '../SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import './FitSection.css';

const YES = [
  'You are open to reflection and personal responsibility',
  'You can set aside consistent time for a daily practice',
  'You want to understand the method before enrolling',
  'You are comfortable asking questions and assessing fit',
];

const NO = [
  'You expect a guaranteed or instant result',
  'You want a substitute for medical or mental-health care',
  'You cannot commit to the programme expectations',
  'You feel pressured to make a decision immediately',
];

export default function FitSection() {
  return (
    <section className="fit-section section-pad">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow="IS IT RIGHT FOR YOU?"
            title="A good fit starts with honest expectations."
            text="The call is a chance for both sides to decide whether the programme is appropriate."
          />
        </Reveal>

        <div className="row g-4 mt-4">
          <div className="col-lg-6">
            <Reveal>
              <div className="fit-card fit-yes">
                <h3>
                  <i className="bi bi-check-circle" aria-hidden="true" />
                  You may be ready if…
                </h3>
                {YES.map((x) => (
                  <p key={x}>
                    <i className="bi bi-check2" aria-hidden="true" />
                    {x}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>
          <div className="col-lg-6">
            <Reveal delay={100}>
              <div className="fit-card fit-no">
                <h3>
                  <i className="bi bi-info-circle" aria-hidden="true" />
                  This may not be right if…
                </h3>
                {NO.map((x) => (
                  <p key={x}>
                    <i className="bi bi-dash" aria-hidden="true" />
                    {x}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}