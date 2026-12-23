import React, { useState } from 'react';
import SectionHeading from '../SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import { faqs } from '../../data/siteContent.js';
import './FAQSection.css';

function FAQList() {
  const [active, setActive] = useState(0);
  return (
    <div className="faq-list">
      {faqs.map(([q, a], i) => (
        <div className={`faq-item ${active === i ? 'active' : ''}`} key={q}>
          <button
            onClick={() => setActive(active === i ? -1 : i)}
            aria-expanded={active === i}
            aria-controls={`faq-panel-${i}`}
            id={`faq-trigger-${i}`}
          >
            <span>{q}</span>
            <i className={`bi ${active === i ? 'bi-dash' : 'bi-plus'}`} aria-hidden="true" />
          </button>
          {active === i && (
            <p id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-trigger-${i}`}>
              {a}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default function FAQSection() {
  return (
    <section className="section-pad faq-section" id="faq">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-4">
            <Reveal>
              <SectionHeading
                centered={false}
                eyebrow="GOOD TO KNOW"
                title="Questions, answered honestly."
                text="If something is not covered here, bring it to the discovery call."
              />
            </Reveal>
          </div>
          <div className="col-lg-8">
            <Reveal delay={100}>
              <FAQList />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}