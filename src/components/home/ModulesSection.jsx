import React from 'react';
import SectionHeading from '../SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import './ModulesSection.css';

const MODULES = [
  ['01', 'Root-cause conversation', 'A structured intake to understand your goals, context and areas of concern.'],
  ['02', 'Daily guided practice', 'A suggested 30–45 minute daily routine, explained before you decide to enrol.'],
  ['03', 'Weekly group sessions', 'Group learning and reflection, subject to programme schedule.'],
  ['04', 'WhatsApp support', 'A channel to ask programme-related questions and receive guidance.'],
  ['05', 'Completion milestone', 'A closing reflection and acknowledgement of your programme participation.'],
  ['06', 'Integration support', 'A period of follow-up support to help you maintain your chosen practices.'],
];

export default function ModulesSection() {
  return (
    <section className="section-pad modules-section">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow="INSIDE THE PROGRAMME"
            title="A structured 60-day experience."
            text="Explore the elements described by the programme. Confirm the exact delivery, schedule, support and terms during your discovery call."
          />
        </Reveal>

        <div className="row g-3 mt-4">
          {MODULES.map(([n, t, d], i) => (
            <div className="col-md-6 col-lg-4" key={n}>
              <Reveal delay={i * 80}>
                <div className="module-card">
                  <span className="module-num">{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}