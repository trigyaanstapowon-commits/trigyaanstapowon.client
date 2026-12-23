import React from 'react';
import SectionHeading from '../SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import './ProblemSection.css';

const CARDS = [
  ['bi-heart-pulse', 'Health and wellbeing', 'You have questions about recurring experiences and want to explore supportive personal practices alongside appropriate professional care.'],
  ['bi-people', 'Relationships', 'You notice familiar communication patterns and want to reflect on your responses, boundaries and relationships.'],
  ['bi-graph-up-arrow', 'Work and money', 'You feel ready to review your habits, decisions and beliefs around work, goals and financial wellbeing.'],
];

export default function ProblemSection() {
  return (
    <section className="section-pad problem-section">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow="A MOMENT TO REFLECT"
            title="When the same patterns keep returning."
            text="Sometimes the first useful step is making space to understand what you are experiencing and what kind of support may be appropriate."
          />
        </Reveal>

        <div className="row g-4 mt-4">
          {CARDS.map(([icon, title, desc], i) => (
            <div className="col-md-4" key={title}>
              <Reveal delay={i * 100}>
                <article className="problem-card">
                  <div className="card-index" aria-hidden="true">0{i + 1}</div>
                  <div className="icon-disc">
                    <i className={`bi ${icon}`} aria-hidden="true" />
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              </Reveal>
            </div>
          ))}
        </div>

        <Reveal delay={200}>
          <p className="center-quote">
            “A thoughtful next step begins with an honest conversation.”
          </p>
        </Reveal>
      </div>
    </section>
  );
}