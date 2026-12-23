import React from 'react';
import './TrustStrip.css';

const STATS = [
  ['19+', 'Years of practice*'],
  ['100+', 'Healing modalities*'],
  ['60', 'Day programme'],
  ['45 min', 'Discovery conversation'],
];

export default function TrustStrip() {
  return (
    <section className="trust-strip">
      <div className="container">
        <div className="trust-grid">
          {STATS.map(([n, l]) => (
            <div className="trust-item" key={l}>
              <div className="trust-number">{n}</div>
              <div className="trust-label">{l}</div>
            </div>
          ))}
        </div>
       
      </div>
    </section>
  );
}