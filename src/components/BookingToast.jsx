import React, { useEffect, useState, useRef } from 'react';
import './BookingToast.css';

/* -------------------------------------------------------------------------- */
/*  DUMMY BOOKINGS — cycles through these every 5s                            */
/*  ⚠️  Replace with real data from an API endpoint when ready                 */
/* -------------------------------------------------------------------------- */
const DUMMY_BOOKINGS = [
  { name: 'Ananya S.', location: 'Bengaluru', time: '2 minutes ago' },
  { name: 'Rahul M.', location: 'Mumbai', time: '5 minutes ago' },
  { name: 'Priya K.', location: 'Hyderabad', time: '8 minutes ago' },
  { name: 'Arjun N.', location: 'Chennai', time: '12 minutes ago' },
  { name: 'Divya R.', location: 'Pune', time: '15 minutes ago' },
  { name: 'Karthik V.', location: 'Bangalore', time: '18 minutes ago' },
  { name: 'Sneha P.', location: 'Delhi', time: '22 minutes ago' },
  { name: 'Vikram T.', location: 'Kolkata', time: '25 minutes ago' },
  { name: 'Meera J.', location: 'Ahmedabad', time: '28 minutes ago' },
  { name: 'Sanjay B.', location: 'Jaipur', time: '32 minutes ago' },
];

const CYCLE_INTERVAL_MS = 5000;      // 5 seconds between toasts
const VISIBLE_DURATION_MS = 4500;    // how long each toast stays visible
const INITIAL_DELAY_MS = 3000;       // first toast appears after 3s

export default function BookingToast() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [paused, setPaused] = useState(false);

  const hideTimerRef = useRef(null);
  const showTimerRef = useRef(null);

  /* Auto-show loop */
  useEffect(() => {
    if (dismissed || paused) return;

    const scheduleNext = (delay) => {
      showTimerRef.current = setTimeout(() => {
        setVisible(true);

        hideTimerRef.current = setTimeout(() => {
          setVisible(false);
          setIndex((i) => (i + 1) % DUMMY_BOOKINGS.length);
          scheduleNext(CYCLE_INTERVAL_MS);
        }, VISIBLE_DURATION_MS);
      }, delay);
    };

    scheduleNext(INITIAL_DELAY_MS);

    return () => {
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [dismissed, paused]);

  if (dismissed) return null;

  const booking = DUMMY_BOOKINGS[index];

  return (
    <div
      className={`booking-toast ${visible ? 'is-visible' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <button
        className="booking-toast-close"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss notification"
        type="button"
      >
        <i className="bi bi-x" aria-hidden="true" />
      </button>

      <div className="booking-toast-icon" aria-hidden="true">
        <i className="bi bi-calendar-check" />
      </div>

      <div className="booking-toast-body">
        <div className="booking-toast-title">
          <strong>{booking.name}</strong> booked a discovery call
        </div>
        <div className="booking-toast-meta">
          <i className="bi bi-geo-alt" aria-hidden="true" />
          {booking.location}
          <span className="booking-toast-dot" aria-hidden="true">·</span>
          <span className="booking-toast-time">{booking.time}</span>
        </div>
      </div>
    </div>
  );
}