import React from 'react';
import SectionHeading from '../SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import { images } from '../../data/siteContent.js';
import './MethodSection.css';

const PHASES = [
  [
    '01',
    'Dissolve',
    'Explore the patterns and experiences you would like to work on, and understand the foundations of the method.',
  ],
  [
    '02',
    'Awaken',
    'Learn the guided practices and reflective tools that form the programme’s daily process.',
  ],
  [
    '03',
    'Embody',
    'Build consistency and integrate useful practices into everyday life, at a pace that is sustainable for you.',
  ],
];

export default function MethodSection() {
  return (
    <section className="method-section section-pad" id="method">
      <div className="container">
        <div className="row align-items-center gy-5">
          <div className="col-lg-5">
            <Reveal>
              <div className="image-frame">
                <img
                  src={images.method}
                  alt="Quiet meditation space"
                  className="method-img"
                />
                <span className="image-stamp">
                  THE
                  <br />
                  TRIGYOJAS
                  <br />
                  METHOD
                </span>
              </div>
            </Reveal>
          </div>

          <div className="col-lg-7 ps-lg-5">
            <Reveal delay={100}>
              <SectionHeading
                centered={false}
                eyebrow="THE APPROACH"
                title="Three phases. One considered journey."
                text="The Trigyojas method is presented as a sequence of reflection, guided practice and integration. During the discovery call, you can ask how each phase works and decide whether it aligns with your needs."
              />
            </Reveal>

            <div className="phase-list">
              {PHASES.map(([n, t, d], i) => (
                <Reveal key={n} delay={150 + i * 100}>
                  <div className="phase-row">
                    <span className="phase-num">{n}</span>
                    <div className="phase-body">
                      <h3>{t}</h3>
                      <p>{d}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}