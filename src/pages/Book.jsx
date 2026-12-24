import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { createBooking } from '../lib/api.js';
import './Book.css';

/* -------------------------------------------------------------------------- */
/*  API BASE URL                                                              */
/* -------------------------------------------------------------------------- */
const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

/* -------------------------------------------------------------------------- */
/*  WHATSAPP COMMUNITY LINK                                                   */
/* -------------------------------------------------------------------------- */
const WHATSAPP_LINK = 'https://chat.whatsapp.com/JZJS53GazQQ3x0yEo3ix2U';

// Set VITE_WHATSAPP_BUSINESS_NUMBER in Vercel and client/.env.
// Format: country code + number, digits only (example: 919876543210).
const WHATSAPP_BUSINESS_NUMBER =
  import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER || '';

/* -------------------------------------------------------------------------- */
/*  STATIC DATA                                                               */
/* -------------------------------------------------------------------------- */
const trustPoints = [
  'Discuss your situation and goals',
  'Understand the Trigyojas method',
  'Honest fit assessment',
  'No obligation to enrol',
];

const QUIZ_Q1_OPTIONS = [
  'Relationships',
  'Money & abundance',
  'Career & purpose',
  'Emotional wellbeing - overthinking, fear, inner heaviness, lack of clarity & peace',
  'Self — low confidence, self-doubt, procrastination or self-sabotage',
  'Health & vitality — recurring concerns affecting my overall wellbeing',
  'I feel stuck across multiple areas of my life',
];

const QUIZ_Q2_OPTIONS = [
  'Less than 6 months',
  '1 year – 2 years',
  '5 years',
  'More than 5 years',
  'It has been present for most of my life',
];

const QUIZ_Q3_OPTIONS = [
  'Below ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000 – ₹1,50,000',
];

/* -------------------------------------------------------------------------- */
/*  VALIDATION HELPERS                                                        */
/* -------------------------------------------------------------------------- */
function isValidPhone(phone) {
  if (typeof phone !== 'string') return false;
  const trimmed = phone.trim();
  if (!/^[0-9+()\-\s]{8,20}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

/* -------------------------------------------------------------------------- */
/*  META ATTRIBUTION HELPERS                                                  */
/* -------------------------------------------------------------------------- */

// Read Meta attribution cookies at the time of booking/payment. App.jsx
// creates _fbc from fbclid when the click ID is available in the URL.
function getMetaAttribution() {
  const readCookie = (name) => {
    if (typeof document === 'undefined') return '';
    const prefix = `${name}=`;
    const item = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith(prefix));
    return item ? decodeURIComponent(item.slice(prefix.length)) : '';
  };

  const params =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();

  return {
    fbclid: params.get('fbclid') || '',
    fbc: readCookie('_fbc'),
    fbp: readCookie('_fbp'),
  };
}

/* -------------------------------------------------------------------------- */
/*  RAZORPAY SCRIPT LOADER                                                    */
/* -------------------------------------------------------------------------- */
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/* -------------------------------------------------------------------------- */
/*  COMPONENT                                                                 */
/* -------------------------------------------------------------------------- */
export default function Book() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    preferredTime: '',
    message: '',
    consent: false,
  });
  const [quiz, setQuiz] = useState({ q1: '', q2: '', q3: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [verifiedPayment, setVerifiedPayment] = useState(null);
  const purchaseTrackedRef = useRef(false);

  // ✅ FIX: Purchase event is now fired from a dedicated effect that only
  // runs once `verifiedPayment` is set (i.e. after backend verification).
  // This guarantees the event fires exactly once, after successful payment,
  // and survives React StrictMode / re-renders.
  useEffect(() => {
    if (!verifiedPayment) return;
    if (purchaseTrackedRef.current) return;
    if (typeof window.fbq !== 'function') return;

    const paymentId = verifiedPayment.paymentId || '';
    const orderId = verifiedPayment.orderId || '';

    if (!paymentId) {
      console.warn('[Meta Pixel] Purchase not tracked: missing paymentId');
      return;
    }

    purchaseTrackedRef.current = true;

    window.fbq(
      'track',
      'Purchase',
      {
        value: 199,
        currency: 'INR',
        content_type: 'product',
        content_ids: [orderId || paymentId],
        order_id: orderId,
      },
      {
        eventID: `purchase_${paymentId}`,
      }
    );
  }, [verifiedPayment]);

  // After successful backend verification, open the business WhatsApp chat
  // in the same tab after 5 seconds. The customer still presses Send.
  useEffect(() => {
    if (status !== 'success' || !verifiedPayment || !WHATSAPP_BUSINESS_NUMBER) {
      return undefined;
    }

    const message = [
      'Hello Trigyaans Tapowon Team,',
      '',
      'My booking payment has been completed successfully.',
      '',
      'BOOKING DETAILS',
      `Name: ${verifiedPayment.customer?.name || form.name}`,
      `Email: ${verifiedPayment.customer?.email || form.email}`,
      `Phone: ${verifiedPayment.customer?.phone || form.phone}`,
      `Booking ID: ${verifiedPayment.bookingId || bookingId || 'Not available'}`,
      '',
      'PAYMENT DETAILS',
      'Payment Status: SUCCESSFUL',
      `Payment ID: ${verifiedPayment.paymentId}`,
      `Order ID: ${verifiedPayment.orderId}`,
      `Amount Paid: ₹${Number(verifiedPayment.amountRupees || 199).toFixed(2)}`,
      `Payment Date: ${verifiedPayment.paidAt || new Date().toLocaleString('en-IN')}`,
      '',
      'Please confirm my booking.',
      '',
      'Thank you.'
    ].join('\\n');

    const whatsappUrl =
      `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;

    const timer = window.setTimeout(() => {
      window.location.assign(whatsappUrl);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [status, verifiedPayment, form.name, form.email, form.phone, bookingId]);

  const update = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const updateQuiz = (e) => {
    const { name, value } = e.target;
    setQuiz((prev) => ({ ...prev, [name]: value }));
  };

  /* ----------------------------------------------------------------------- */
  /*  VALIDATION                                                            */
  /* ----------------------------------------------------------------------- */
  function validateStep1() {
    setError('');

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (!isValidPhone(form.phone)) {
      setError(
        'Please enter a valid phone number (8–15 digits; may include +, -, (), and spaces).'
      );
      return false;
    }
    if (!form.consent) {
      setError('Please provide consent to be contacted.');
      return false;
    }
    return true;
  }

  function validateStep2() {
    setError('');

    if (!quiz.q1) {
      setError('Please select the area of your life where you feel most stuck.');
      return false;
    }
    if (!quiz.q2) {
      setError('Please select how long you have been experiencing this pattern.');
      return false;
    }
    if (!quiz.q3) {
      setError('Please select your preferred investment range.');
      return false;
    }
    return true;
  }

  function handleNext() {
    if (step === 1 && validateStep1()) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (step === 2 && validateStep2()) {
      setStep(3);

      // Meta Pixel: Track that user reached the checkout step
      if (window.fbq) {
        window.fbq('track', 'InitiateCheckout', {
          value: 199,
          currency: 'INR',
        });
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleBack() {
    setError('');
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ----------------------------------------------------------------------- */
  /*  PAYMENT VERIFICATION                                                  */
  /* ----------------------------------------------------------------------- */
  async function handlePaymentSuccess(response, bookingIdFromServer) {
    try {
      const verifyRes = await fetch(`${API}/razorpay/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          bookingId: bookingIdFromServer,
          customer: {
            name: form.name,
            email: form.email,
            phone: form.phone,
          },
          // Forward browser attribution for backend records / optional CAPI use.
          // The backend must explicitly persist/use these fields if required.
          metaAttribution: getMetaAttribution(),
        }),
      });

      const contentType = verifyRes.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await verifyRes.text();
        console.error('Non-JSON verify response:', text.slice(0, 300));
        throw new Error('Payment verification service unreachable.');
      }

      const data = await verifyRes.json();
      if (!verifyRes.ok || !data.success) {
        throw new Error(data.message || 'Payment verification failed');
      }

      // ✅ FIX: Only store verified payment data. The Purchase event is
      // fired by the dedicated useEffect above, not inline here.
      setVerifiedPayment({
        ...data,
        bookingId: data.bookingId || bookingIdFromServer,
        customer: data.customer || {
          name: form.name,
          email: form.email,
          phone: form.phone,
        },
        amountRupees:
          data.amountRupees ??
          (Number(data.amountPaise ?? 19900) / 100),
        paidAt: data.paidAt || new Date().toLocaleString('en-IN'),
        // ✅ FIX: Ensure paymentId and orderId are always present on the
        // verifiedPayment object so the Purchase effect can rely on them.
        paymentId:
          data.paymentId || response.razorpay_payment_id || '',
        orderId:
          data.orderId || response.razorpay_order_id || '',
      });

      setStatus('success');
    } catch (err) {
      console.error('Verify error:', err);
      setError(
        err.message || 'Payment verification failed. Please contact support.'
      );
      setStatus('idle');
    }
  }

  /* ----------------------------------------------------------------------- */
  /*  SUBMIT — booking + payment                                            */
  /* ----------------------------------------------------------------------- */
  async function submit(e) {
    e.preventDefault();
    setError('');

    if (step !== 3) {
      handleNext();
      return;
    }

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      setError(
        'Unable to load payment gateway. Please check your connection and try again.'
      );
      return;
    }

    setStatus('loading');

    try {
      /* ---- 1. Create booking ---- */
      const booking = await createBooking({
        ...form,
        callType: '45-minute discovery call',
        quizAnswers: {
          stuckArea: quiz.q1,
          patternDuration: quiz.q2,
          investmentRange: quiz.q3,
        },
      });

      const newBookingId =
        booking?._id || booking?.bookingId || booking?.id || '';
      setBookingId(newBookingId);

      /* ---- 2. Create Razorpay order ---- */
      const orderRes = await fetch(`${API}/razorpay/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: 19900,
          currency: 'INR',
          receipt: `bk_${newBookingId || Date.now()}`,
          notes: {
            bookingId: String(newBookingId),
            name: form.name,
            email: form.email,
            phone: form.phone,
          },
        }),
      });

      const orderContentType = orderRes.headers.get('content-type');
      if (
        !orderContentType ||
        !orderContentType.includes('application/json')
      ) {
        const text = await orderRes.text();
        console.error('Non-JSON order response:', text.slice(0, 300));
        throw new Error(
          orderRes.status === 404
            ? 'Payment service not reachable. Please try again shortly.'
            : 'Unexpected server response. Please try again.'
        );
      }

      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.order_id) {
        throw new Error(
          orderData.message || 'Unable to create payment order'
        );
      }

      /* ---- 3. Open Razorpay Checkout ---- */
      setStatus('paying');

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.order_id,
        name: 'Trigyaans Tapowon',
        description: '45-minute discovery call',
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone,
        },
        notes: {
          bookingId: String(newBookingId),
        },
        theme: { color: '#d4af37' },
        handler: (response) =>
          handlePaymentSuccess(response, newBookingId),
        modal: {
          ondismiss: () => setStatus('idle'),
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on('payment.failed', (response) => {
        setError(
          response.error?.description ||
            'Payment failed. Please try again or use a different method.'
        );
        setStatus('idle');
      });

      rzp.open();
    } catch (err) {
      console.error('Submit error:', err);
      setError(
        err.message ||
          err.response?.data?.message ||
          'Something went wrong. Please try again.'
      );
      setStatus('idle');
    }
  }

  /* ----------------------------------------------------------------------- */
  /*  SUCCESS SCREEN                                                        */
  /* ----------------------------------------------------------------------- */
  if (status === 'success') {
    return (
      <>
        <Navbar />
        <main className="booking-page">
          <div className="container booking-container">
            <div
              className="success-panel"
              style={{
                maxWidth: 620,
                margin: '4rem auto',
                padding: '3rem 2rem',
              }}
            >
              <div className="success-icon">
                <i className="bi bi-check-lg" aria-hidden="true" />
              </div>

              <h3>Payment successful!</h3>

              <p>
                Your discovery call payment has been received and verified.
                The team will contact you shortly to arrange a time.
              </p>

              {WHATSAPP_BUSINESS_NUMBER && (
                <p style={{ marginTop: '0.75rem', color: '#15803d', fontWeight: 600 }}>
                  Opening WhatsApp in 5 seconds…
                </p>
              )}

              <div
                style={{
                  marginTop: '2rem',
                  padding: '1.75rem 1.5rem',
                  borderRadius: 16,
                  background:
                    'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                  border: '1px solid #86efac',
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '0.85rem',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: '#25D366',
                      color: '#fff',
                      fontSize: '1.3rem',
                      flexShrink: 0,
                    }}
                  >
                    <i className="bi bi-whatsapp" aria-hidden="true" />
                  </div>
                  <strong
                    style={{
                      fontFamily:
                        "'Fraunces', 'Playfair Display', Georgia, serif",
                      fontSize: '1.15rem',
                      color: '#166534',
                      fontWeight: 600,
                    }}
                  >
                    One last step
                  </strong>
                </div>

                <p
                  style={{
                    margin: '0 0 1rem',
                    color: '#166534',
                    fontSize: '0.92rem',
                    lineHeight: 1.65,
                    fontFamily: "'Manrope', system-ui, sans-serif",
                  }}
                >
                  Your payment has been verified. We are preparing a WhatsApp
                  confirmation message with your booking and payment details.
                  WhatsApp will open automatically in 5 seconds. Please review
                  the message and press <strong>Send</strong>.
                </p>

                {WHATSAPP_BUSINESS_NUMBER && verifiedPayment && (
                  <a
                    href={`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent([
                      'Hello Trigyaans Tapowon Team,',
                      '',
                      'My booking payment has been completed successfully.',
                      '',
                      'BOOKING DETAILS',
                      `Name: ${verifiedPayment.customer?.name || form.name}`,
                      `Email: ${verifiedPayment.customer?.email || form.email}`,
                      `Phone: ${verifiedPayment.customer?.phone || form.phone}`,
                      `Booking ID: ${verifiedPayment.bookingId || bookingId || 'Not available'}`,
                      '',
                      'PAYMENT DETAILS',
                      'Payment Status: SUCCESSFUL',
                      `Payment ID: ${verifiedPayment.paymentId}`,
                      `Order ID: ${verifiedPayment.orderId}`,
                      `Amount Paid: ₹${Number(verifiedPayment.amountRupees || 199).toFixed(2)}`,
                      `Payment Date: ${verifiedPayment.paidAt || new Date().toLocaleString('en-IN')}`,
                      '',
                      'Please confirm my booking.',
                      '',
                      'Thank you.'
                    ].join('\\n'))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      width: '100%',
                      marginBottom: '0.75rem',
                      padding: '0.95rem 1.5rem',
                      borderRadius: 50,
                      background: '#128C7E',
                      color: '#fff',
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <i className="bi bi-whatsapp" aria-hidden="true" />
                    Send payment confirmation
                  </a>
                )}

                {!WHATSAPP_BUSINESS_NUMBER && (
                  <p style={{ margin: '0 0 1rem', color: '#166534', fontSize: '0.82rem' }}>
                    Add VITE_WHATSAPP_BUSINESS_NUMBER to your Vercel environment
                    variables to enable automatic WhatsApp payment confirmation.
                  </p>
                )}

                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    width: '100%',
                    padding: '0.95rem 1.5rem',
                    borderRadius: 50,
                    background: '#25D366',
                    color: '#fff',
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    textDecoration: 'none',
                    boxShadow: '0 6px 18px rgba(37, 211, 102, 0.35)',
                  }}
                >
                  <i className="bi bi-whatsapp" aria-hidden="true" />
                  Join WhatsApp Community
                </a>

                <p
                  style={{
                    margin: '0.85rem 0 0',
                    fontSize: '0.78rem',
                    color: '#15803d',
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontStyle: 'italic',
                    textAlign: 'center',
                  }}
                >
                  WhatsApp requires you to press Send to share the confirmation. ✨
                </p>
              </div>

              {bookingId && (
                <p
                  style={{
                    marginTop: '1.25rem',
                    fontSize: '0.78rem',
                    color: '#8a7c6a',
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    letterSpacing: '0.02em',
                  }}
                >
                  Booking ID:{' '}
                  <code style={{ color: '#b8941f' }}>{bookingId}</code>
                </p>
              )}

              <Link
                to="/"
                className="btn-panel-cta"
                style={{ marginTop: '1.5rem' }}
              >
                Return to home <i className="bi bi-arrow-up-right ms-2" />
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  /* ----------------------------------------------------------------------- */
  /*  MAIN FORM                                                             */
  /* ----------------------------------------------------------------------- */
  const isBusy = status === 'loading' || status === 'paying';

  return (
    <>
      <Navbar />
      <main className="booking-page">
        <div className="container booking-container">
          <div className="row justify-content-center">
            <div className="col-lg-11">
              <Link to="/" className="booking-back">
                <i className="bi bi-arrow-left" aria-hidden="true" /> Back to
                home
              </Link>

              {/* ============ STEPPER ============ */}
              <div className="booking-stepper">
                <div
                  className={`booking-step ${step >= 1 ? 'active' : ''} ${
                    step > 1 ? 'completed' : ''
                  }`}
                >
                  <div className="booking-step-circle">
                    {step > 1 ? (
                      <i className="bi bi-check-lg" aria-hidden="true" />
                    ) : (
                      '1'
                    )}
                  </div>
                  <span className="booking-step-label">Your Details</span>
                </div>

                <div
                  className={`booking-step-line ${step > 1 ? 'active' : ''}`}
                />

                <div
                  className={`booking-step ${step >= 2 ? 'active' : ''} ${
                    step > 2 ? 'completed' : ''
                  }`}
                >
                  <div className="booking-step-circle">
                    {step > 2 ? (
                      <i className="bi bi-check-lg" aria-hidden="true" />
                    ) : (
                      '2'
                    )}
                  </div>
                  <span className="booking-step-label">Your Reflection</span>
                </div>

                <div
                  className={`booking-step-line ${step > 2 ? 'active' : ''}`}
                />

                <div className={`booking-step ${step >= 3 ? 'active' : ''}`}>
                  <div className="booking-step-circle">3</div>
                  <span className="booking-step-label">Payment</span>
                </div>
              </div>

              <div className="row g-0 booking-panel">
                {/* ============= LEFT SUMMARY ============= */}
                <div className="col-lg-4 booking-summary">
                  <div className="summary-orb" aria-hidden="true" />
                  <div className="eyebrow light">
                    <span /> PERSONAL DISCOVERY
                  </div>
                  <h1>
                    Your next step
                    <br />
                    <em>starts here.</em>
                  </h1>
                  <p className="summary-lead">
                    A one-to-one 45-minute discovery call with TharaSachin MMJ.
                  </p>
                  <div className="summary-price">
                    ₹199 <del>₹2,999</del>
                  </div>
                  <ul className="summary-list">
                    {trustPoints.map((point) => (
                      <li key={point}>
                        <i className="bi bi-check2" aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <small className="summary-note">
                    Secure payment processed by Razorpay.
                  </small>
                </div>

                {/* ============= RIGHT FORM ============= */}
                <div className="col-lg-8 booking-form-wrap">
                  {/* STEP 1 */}
                  {step === 1 && (
                    <>
                      <h2>Your details</h2>
                      <p className="booking-sub">
                        Share your information so we can reach you about the
                        discovery call.
                      </p>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleNext();
                        }}
                        className="booking-form"
                        noValidate
                      >
                        <label className="field">
                          <span className="field-label">Full name *</span>
                          <input
                            name="name"
                            value={form.name}
                            onChange={update}
                            required
                            minLength={2}
                            maxLength={80}
                            placeholder="Your name"
                            autoComplete="name"
                          />
                        </label>

                        <div className="row g-3">
                          <div className="col-md-6">
                            <label className="field">
                              <span className="field-label">
                                Email address *
                              </span>
                              <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={update}
                                required
                                maxLength={120}
                                placeholder="you@example.com"
                                autoComplete="email"
                              />
                            </label>
                          </div>
                          <div className="col-md-6">
                            <label className="field">
                              <span className="field-label">
                                Phone number *
                              </span>
                              <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={update}
                                required
                                placeholder="+91 98765 43210"
                                autoComplete="tel"
                              />
                            </label>
                          </div>
                        </div>

                        <label className="field">
                          <span className="field-label">
                            Preferred time to be contacted
                          </span>
                          <select
                            name="preferredTime"
                            value={form.preferredTime}
                            onChange={update}
                          >
                            <option value="">Select a preference</option>
                            <option>Morning</option>
                            <option>Afternoon</option>
                            <option>Evening</option>
                            <option>Flexible</option>
                          </select>
                        </label>

                        <label className="consent">
                          <input
                            type="checkbox"
                            name="consent"
                            checked={form.consent}
                            onChange={update}
                            required
                          />
                          <span>
                            I agree to be contacted about this discovery-call
                            enquiry and have read the privacy notice.
                          </span>
                        </label>

                        {error && (
                          <div className="form-error" role="alert">
                            <i
                              className="bi bi-exclamation-circle"
                              aria-hidden="true"
                            />
                            {error}
                          </div>
                        )}

                        <button
                          type="submit"
                          className="btn-submit"
                          disabled={isBusy}
                        >
                          Continue to Your Reflection
                          <i
                            className="bi bi-arrow-right ms-2"
                            aria-hidden="true"
                          />
                        </button>
                      </form>
                    </>
                  )}

                  {/* STEP 2 */}
                  {step === 2 && (
                    <>
                      <h2>A moment to reflect.</h2>
                      <p className="booking-sub">
                        Before we meet, share a little about what's brought you
                        here. These answers help us prepare for our conversation
                        — there are no right or wrong answers.
                      </p>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleNext();
                        }}
                        className="booking-form"
                        noValidate
                      >
                        <div className="quiz-question">
                          <div className="quiz-question-label">
                            1. What is the ONE area of your life where you feel
                            most stuck and want to transform right now?{' '}
                            <span className="quiz-required">*</span>
                          </div>
                          <div className="quiz-options">
                            {QUIZ_Q1_OPTIONS.map((option) => (
                              <label
                                key={option}
                                className={`quiz-option ${
                                  quiz.q1 === option ? 'selected' : ''
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="q1"
                                  value={option}
                                  checked={quiz.q1 === option}
                                  onChange={updateQuiz}
                                />
                                <span className="quiz-option-text">
                                  {option}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="quiz-question">
                          <div className="quiz-question-label">
                            2. How long have you been experiencing this
                            pattern? <span className="quiz-required">*</span>
                          </div>
                          <div className="quiz-options">
                            {QUIZ_Q2_OPTIONS.map((option) => (
                              <label
                                key={option}
                                className={`quiz-option ${
                                  quiz.q2 === option ? 'selected' : ''
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="q2"
                                  value={option}
                                  checked={quiz.q2 === option}
                                  onChange={updateQuiz}
                                />
                                <span className="quiz-option-text">
                                  {option}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="quiz-question">
                          <div className="quiz-question-label">
                            3. What level of investment are you prepared to
                            make for your 60-day transformation to live the
                            life you have always desired?{' '}
                            <span className="quiz-required">*</span>
                          </div>
                          <div className="quiz-options">
                            {QUIZ_Q3_OPTIONS.map((option) => (
                              <label
                                key={option}
                                className={`quiz-option ${
                                  quiz.q3 === option ? 'selected' : ''
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="q3"
                                  value={option}
                                  checked={quiz.q3 === option}
                                  onChange={updateQuiz}
                                />
                                <span className="quiz-option-text">
                                  {option}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {error && (
                          <div className="form-error" role="alert">
                            <i
                              className="bi bi-exclamation-circle"
                              aria-hidden="true"
                            />
                            {error}
                          </div>
                        )}

                        <div className="booking-step-actions">
                          <button
                            type="button"
                            className="btn-back"
                            onClick={handleBack}
                          >
                            <i
                              className="bi bi-arrow-left me-2"
                              aria-hidden="true"
                            />
                            Back
                          </button>
                          <button type="submit" className="btn-submit">
                            Continue to Payment
                            <i
                              className="bi bi-arrow-right ms-2"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </form>
                    </>
                  )}

                  {/* STEP 3 */}
                  {step === 3 && (
                    <>
                      <h2>Complete your payment</h2>
                      <p className="booking-sub">
                        Review your details and proceed to secure payment.
                      </p>

                      <div className="booking-review">
                        <div className="review-block">
                          <div className="review-label">Your details</div>
                          <div className="review-content">
                            <strong>{form.name}</strong>
                            <br />
                            {form.email} · {form.phone}
                            {form.preferredTime && (
                              <>
                                <br />
                                Preferred time: {form.preferredTime}
                              </>
                            )}
                          </div>
                        </div>

                        <div className="review-block">
                          <div className="review-label">
                            Your reflection
                          </div>
                          <div className="review-content">
                            <div className="review-answer">
                              <span className="review-q">Area of focus:</span>
                              <span>{quiz.q1}</span>
                            </div>
                            <div className="review-answer">
                              <span className="review-q">
                                Duration of pattern:
                              </span>
                              <span>{quiz.q2}</span>
                            </div>
                            <div className="review-answer">
                              <span className="review-q">
                                Investment range:
                              </span>
                              <span>{quiz.q3}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <form
                        onSubmit={submit}
                        className="booking-form"
                        noValidate
                      >
                        {error && (
                          <div className="form-error" role="alert">
                            <i
                              className="bi bi-exclamation-circle"
                              aria-hidden="true"
                            />
                            {error}
                          </div>
                        )}

                        <div className="booking-step-actions">
                          <button
                            type="button"
                            className="btn-back"
                            onClick={handleBack}
                            disabled={isBusy}
                          >
                            <i
                              className="bi bi-arrow-left me-2"
                              aria-hidden="true"
                            />
                            Back
                          </button>
                          <button
                            type="submit"
                            className="btn-submit"
                            disabled={isBusy}
                          >
                            {status === 'loading' && (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm me-2"
                                  role="status"
                                  aria-hidden="true"
                                />
                                Preparing payment…
                              </>
                            )}
                            {status === 'paying' && (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm me-2"
                                  role="status"
                                  aria-hidden="true"
                                />
                                Waiting for payment…
                              </>
                            )}
                            {status === 'idle' && (
                              <>
                                Pay ₹199 &amp; book call
                                <i
                                  className="bi bi-arrow-right ms-2"
                                  aria-hidden="true"
                                />
                              </>
                            )}
                          </button>
                        </div>

                        <p className="form-note">
                          <i className="bi bi-lock" aria-hidden="true" />
                          Payment is securely processed by Razorpay. Your card
                          details are never stored on our servers.
                        </p>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}