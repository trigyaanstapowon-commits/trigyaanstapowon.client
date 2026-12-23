import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './Legal.css';

/* -------------------------------------------------------------------------- */
/*  CONTENT — replace these placeholders with final, business-specific copy    */
/*  before accepting payments or launching.                                    */
/* -------------------------------------------------------------------------- */
const copy = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: 08/12/2026',
    intro:
      'This page is a draft placeholder. Before launch, publish a complete privacy policy identifying the legal entity, data collected, purposes, processors, retention periods, user rights, contact details and applicable grievance process.',
    sections: [
      {
        heading: 'Information we collect',
        body:
          'Describe the categories of personal data collected (e.g. name, email, phone, payment details, usage data) and the lawful basis for processing under applicable law.',
      },
      {
        heading: 'How we use your information',
        body:
          'Explain the specific purposes for which data is processed — programme delivery, communications, payment processing, analytics, support — and confirm no sale of personal data.',
      },
      {
        heading: 'Third-party processors',
        body:
          'List the vendors and processors that handle personal data on your behalf (hosting, payments, messaging, analytics), with links to their own privacy policies.',
      },
      {
        heading: 'Retention',
        body:
          'State how long each category of data is retained, and how it is securely deleted or anonymised thereafter.',
      },
      {
        heading: 'Your rights',
        body:
          'Describe the rights available to users (access, correction, deletion, portability, objection, withdrawal of consent) and how to exercise them.',
      },
      {
        heading: 'Contact & grievance',
        body:
          'Provide the name of the data controller, a dedicated privacy contact email, and (where applicable) a grievance officer name and response timeline.',
      },
    ],
  },

  terms: {
    title: 'Terms of Service',
    updated: 'Last updated: 08/12/2026',
    intro:
      'This page is a draft placeholder. Before launch, confirm programme scope, eligibility, fees, scheduling, cancellations, user responsibilities, limitations, dispute process and governing law with a qualified professional.',
    sections: [
      {
        heading: 'Programme scope',
        body:
          'Describe what the programme is and is not — a personal-development / consciousness practice, explicitly not medical care, diagnosis, treatment or a substitute for professional care.',
      },
      {
        heading: 'Eligibility',
        body:
          'State the minimum age (18+), any health or psychological conditions that require prior professional clearance, and any jurisdictions where the programme is unavailable.',
      },
      {
        heading: 'Fees, scheduling & cancellation',
        body:
          'List all fees, how and when they are charged, rescheduling windows, cancellation windows and no-show terms. Cross-reference the Refund Policy.',
      },
      {
        heading: 'User responsibilities',
        body:
          'Explain the participant’s responsibilities — honest communication, commitment to practice, respectful conduct in group sessions, and consultation with qualified professionals for medical or mental-health concerns.',
      },
      {
        heading: 'Limitations of liability',
        body:
          'Set out the disclaimers, limitation of liability, and any indemnity provisions, in line with applicable consumer-protection law.',
      },
      {
        heading: 'Governing law & disputes',
        body:
          'State the governing law, the jurisdiction for disputes, and any internal grievance or escalation process before formal action.',
      },
    ],
  },

  refund: {
    title: 'Refund Policy',
    updated: 'Last updated: 08/12/2026',
    intro:
      'This page is a draft placeholder. Before launch, state the exact refund, cancellation, rescheduling and no-show terms for the discovery call and any programme enrolment. Ensure the policy matches the payment provider configuration and applicable law.',
    sections: [
      {
        heading: 'Discovery call (₹199)',
        body:
          'Specify eligibility, timing and method for refunds on the discovery-call fee — for example, cancellations made more than 24 hours before the scheduled call.',
      },
      {
        heading: 'Programme enrolment',
        body:
          'Detail the refund windows for the full programme (e.g. cooling-off period, pro-rata refunds after a defined point), and any non-refundable components.',
      },
      {
        heading: 'Rescheduling & no-shows',
        body:
          'State how many reschedules are allowed, the notice required, and what happens on a no-show, for both the discovery call and programme sessions.',
      },
      {
        heading: 'Processing time',
        body:
          'State how long refunds take to appear on the original payment method, and whether any processing fees are deducted.',
      },
      {
        heading: 'How to request a refund',
        body:
          'Provide the exact channel (email address, form) and required information (booking reference, date of payment, reason) for initiating a refund.',
      },
      {
        heading: 'Contact',
        body:
          'Provide a refund-specific contact — e.g. trigyaanstapowon@gmail.com — and expected response time.',
      },
    ],
  },
};

/* -------------------------------------------------------------------------- */
/*  COMPONENT                                                                  */
/* -------------------------------------------------------------------------- */
export default function Legal({ type = 'privacy' }) {
  const data = copy[type] || copy.privacy;

  return (
    <>
      <Navbar />
      <main className="legal-page">
        <div className="container legal-container">
          {/* Back link */}
          <Link to="/" className="legal-back">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Back home
          </Link>

          {/* Header */}
          <header className="legal-header">
            <div className="eyebrow">
              <span /> TRIGYAANS TAPOWON
            </div>
            <h1>{data.title}</h1>
            <p className="legal-updated">{data.updated}</p>
            <p className="legal-intro">{data.intro}</p>
          </header>

          {/* Draft warning */}
          <div className="legal-alert" role="note">
            <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
            <div>
              <strong>Draft content.</strong> This is not a final legal policy.
              Replace it with business-specific terms before accepting payments.
            </div>
          </div>

          {/* Section list */}
          <div className="legal-sections">
            {data.sections.map((s, i) => (
              <section className="legal-block" key={s.heading}>
                <div className="legal-block-index">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="legal-block-body">
                  <h2>{s.heading}</h2>
                  <p>{s.body}</p>
                </div>
              </section>
            ))}
          </div>

          {/* Footer note */}
          <div className="legal-footnote">
            <p>
              For questions about this policy, contact{' '}
              <a href="mailto:trigyaanstapowon@gmail.com">trigyaanstapowon@gmail.com</a>.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}