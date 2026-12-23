import React from 'react';
import './SectionHeading.css';

export default function SectionHeading({
  eyebrow,
  title,
  text,
  centered = true,
  light = false,       // true = light text (for dark backgrounds)
  size = 'md',         // 'sm' | 'md' | 'lg'
  className = '',
  id,
}) {
  const wrapperClasses = [
    'section-heading',
    `section-heading--${size}`,
    centered ? 'text-center mx-auto' : '',
    light ? 'section-heading--light' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses} id={id}>
      {eyebrow && (
        <div className="eyebrow">
          <span className="eyebrow-line" />
          <span className="eyebrow-text">{eyebrow}</span>
          <span className="eyebrow-line" />
        </div>
      )}

      <h2 className="section-heading__title">{title}</h2>

      {text && <p className="section-heading__text">{text}</p>}
    </div>
  );
}