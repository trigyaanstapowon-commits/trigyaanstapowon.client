import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { adminBookings } from '../../lib/adminApi';
import './Admin.css';

const STATUSES = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
];

function formatINR(paise) {
  return `₹${(paise / 100).toLocaleString('en-IN')}`;
}

function formatDateShort(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Bookings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [exporting, setExporting] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    adminBookings
      .list({ page, limit: 20, status, search })
      .then((data) => {
        setItems(data.items || []);
        setMeta({ total: data.total, totalPages: data.totalPages });
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load bookings.')
      )
      .finally(() => setLoading(false));
  }, [page, status, search]);

  /* ----------------------------------------------------------------------- */
  /*  EXPORT TO EXCEL                                                        */
  /* ----------------------------------------------------------------------- */
  async function exportToExcel() {
    try {
      setExporting(true);
      setError('');

      const allData = await adminBookings.list({
        page: 1,
        limit: 10000,
        status,
        search,
      });

      const rows = (allData.items || []).map((b) => ({
        'Booking ID': b._id,
        Name: b.name || '',
        Email: b.email || '',
        Phone: b.phone || '',
        'Preferred Time': b.preferredTime || '',
        'Call Type': b.callType || '',
        Message: b.message || '',
        'Q1 · Area of Focus': b.quizAnswers?.stuckArea || '',
        'Q2 · Pattern Duration': b.quizAnswers?.patternDuration || '',
        'Q3 · Investment Range': b.quizAnswers?.investmentRange || '',
        'Payment Status': b.paymentStatus || '',
        'Amount Paid (₹)': b.amountPaid ? b.amountPaid / 100 : 0,
        'Razorpay Order ID': b.razorpayOrderId || '',
        'Razorpay Payment ID': b.razorpayPaymentId || '',
        'Paid At': b.paidAt ? formatDateTime(b.paidAt) : '',
        'Created At': formatDateTime(b.createdAt),
      }));

      if (rows.length === 0) {
        setError('No bookings to export.');
        setExporting(false);
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(rows);

      const columnWidths = Object.keys(rows[0]).map((key) => {
        const maxLen = Math.max(
          key.length,
          ...rows.map((row) => String(row[key] ?? '').length)
        );
        return { wch: Math.min(Math.max(maxLen + 2, 12), 50) };
      });
      worksheet['!cols'] = columnWidths;

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Bookings');

      const paidCount = rows.filter((r) => r['Payment Status'] === 'paid').length;
      const totalRevenue = rows
        .filter((r) => r['Payment Status'] === 'paid')
        .reduce((sum, r) => sum + (r['Amount Paid (₹)'] || 0), 0);

      const areaCounts = {};
      rows.forEach((r) => {
        const area = r['Q1 · Area of Focus'];
        if (area) areaCounts[area] = (areaCounts[area] || 0) + 1;
      });

      const summaryData = [
        ['Trigyaans Tapowon — Bookings Export'],
        ['Generated on', new Date().toLocaleString('en-IN')],
        ['Filter', status === 'all' ? 'All statuses' : status],
        ['Search', search || '(none)'],
        [],
        ['Total Bookings', rows.length],
        ['Paid', paidCount],
        ['Pending', rows.filter((r) => r['Payment Status'] === 'pending').length],
        ['Failed', rows.filter((r) => r['Payment Status'] === 'failed').length],
        ['Refunded', rows.filter((r) => r['Payment Status'] === 'refunded').length],
        ['Total Revenue (₹)', totalRevenue],
        [],
        ['Quiz — Area of Focus Distribution'],
        ...Object.entries(areaCounts).map(([area, count]) => [area, count]),
      ];

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      summarySheet['!cols'] = [{ wch: 40 }, { wch: 30 }];
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      const stamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:T]/g, '-');
      const filename = `bookings-${status}-${stamp}.xlsx`;

      XLSX.writeFile(workbook, filename);
    } catch (err) {
      console.error('Export error:', err);
      setError('Failed to export Excel file. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  /* ----------------------------------------------------------------------- */
  /*  CURRENT PAGE TOTALS                                                    */
  /* ----------------------------------------------------------------------- */
  const pagePaid = items.filter((b) => b.paymentStatus === 'paid').length;
  const pageRevenue = items
    .filter((b) => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + (b.amountPaid || 0), 0);
  const pageQuizCount = items.filter(
    (b) => b.quizAnswers && b.quizAnswers.stuckArea
  ).length;

  return (
    <div className="admin-bookings">
      {/* ============ TOOLBAR ============ */}
      <div
        className="admin-bookings-toolbar"
        style={{ flexWrap: 'wrap', gap: '0.5rem' }}
      >
        <div className="admin-tabs" style={{ flexWrap: 'wrap' }}>
          {STATUSES.map((s) => (
            <button
              key={s.value}
              className={`admin-tab ${status === s.value ? 'active' : ''}`}
              onClick={() => {
                setStatus(s.value);
                setPage(1);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div
          className="admin-toolbar-right"
          style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
        >
          <input
            type="search"
            placeholder="Search name, email, phone…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="admin-search"
            style={{ maxWidth: 220 }}
          />

          <button
            className="admin-export-btn"
            onClick={exportToExcel}
            disabled={exporting || loading}
            title="Export all filtered bookings to Excel"
          >
            {exporting ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                />
                Exporting…
              </>
            ) : (
              <>
                <i className="bi bi-file-earmark-excel" aria-hidden="true" />
                Excel
              </>
            )}
          </button>
        </div>
      </div>

      {loading && <div className="admin-empty">Loading bookings…</div>}
      {error && <div className="admin-empty admin-error">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="admin-empty">No bookings found.</div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="admin-table-wrap">
            <table
              className="admin-table admin-table-compact"
              style={{ fontSize: '0.82rem', tableLayout: 'auto', width: '100%' }}
            >
              <thead>
                <tr>
                  <th style={{ minWidth: 140 }}>Name / Contact</th>
                  <th style={{ minWidth: 100 }}>Area of Focus</th>
                  <th style={{ minWidth: 80 }}>Status</th>
                  <th style={{ minWidth: 70 }}>Amount</th>
                  <th style={{ minWidth: 60 }}>Created</th>
                  <th style={{ width: 36 }}></th>
                </tr>
              </thead>
              <tbody>
                {items.map((b) => (
                  <tr key={b._id} style={{ verticalAlign: 'top' }}>
                    <td>
                      <div
                        style={{
                          fontWeight: 600,
                          color: '#1a120b',
                          lineHeight: 1.2,
                        }}
                      >
                        {b.name}
                      </div>
                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: '#8a7c6a',
                          lineHeight: 1.35,
                          marginTop: 2,
                        }}
                      >
                        {b.email}
                        {b.phone ? (
                          <>
                            <br />
                            {b.phone}
                          </>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      {b.quizAnswers?.stuckArea ? (
                        <span
                          className="admin-quiz-badge"
                          title={b.quizAnswers.stuckArea}
                          style={{
                            display: 'inline-block',
                            maxWidth: 110,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {b.quizAnswers.stuckArea}
                        </span>
                      ) : (
                        <span className="admin-quiz-empty">—</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`admin-badge badge-${b.paymentStatus}`}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td
                      style={{
                        whiteSpace: 'nowrap',
                        fontWeight: 600,
                        color: '#1a120b',
                      }}
                    >
                      {b.amountPaid ? formatINR(b.amountPaid) : '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {formatDateShort(b.createdAt)}
                    </td>
                    <td>
                      <button
                        className="admin-view-btn"
                        onClick={() => setSelectedBooking(b)}
                        title="View full details"
                        style={{ padding: '0.2rem 0.4rem' }}
                      >
                        <i className="bi bi-eye" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ============ SUMMARY BAR ============ */}
          <div
            className="admin-summary-bar"
            style={{
              flexWrap: 'wrap',
              gap: '0.5rem',
              fontSize: '0.82rem',
              padding: '0.75rem 1rem',
            }}
          >
            <div className="admin-summary-item">
              <span className="admin-summary-label">Total (view)</span>
              <span className="admin-summary-value">{meta.total}</span>
            </div>
            <div className="admin-summary-item">
              <span className="admin-summary-label">Paid (page)</span>
              <span className="admin-summary-value">{pagePaid}</span>
            </div>
            <div className="admin-summary-item">
              <span className="admin-summary-label">Quiz done</span>
              <span className="admin-summary-value">
                {pageQuizCount} / {items.length}
              </span>
            </div>
            <div className="admin-summary-item admin-summary-revenue">
              <span className="admin-summary-label">Revenue (page)</span>
              <span className="admin-summary-value">
                {formatINR(pageRevenue)}
              </span>
            </div>
          </div>

          {/* ============ PAGINATION ============ */}
          <div
            className="admin-pagination"
            style={{ fontSize: '0.82rem', padding: '0.5rem 0' }}
          >
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Prev
            </button>
            <span>
              Page {page} / {meta.totalPages} · {meta.total} total
            </span>
            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </div>
        </>
      )}

      {/* ============ BOOKING DETAIL MODAL ============ */}
      {selectedBooking && (
        <div
          className="admin-booking-modal-backdrop"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="admin-booking-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-booking-modal-head">
              <div>
                <h3>Booking details</h3>
                <p className="admin-booking-modal-sub">
                  {selectedBooking.name} ·{' '}
                  {formatDateTime(selectedBooking.createdAt)}
                </p>
              </div>
              <button
                className="admin-booking-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>

            <div className="admin-booking-modal-body">
              <div className="admin-booking-modal-row">
                <span className="admin-booking-modal-label">
                  Payment status
                </span>
                <span
                  className={`admin-badge badge-${selectedBooking.paymentStatus}`}
                >
                  {selectedBooking.paymentStatus}
                </span>
              </div>

              <div className="admin-booking-modal-section">
                <h4>
                  <i className="bi bi-person" aria-hidden="true" /> Personal info
                </h4>
                <div className="admin-booking-detail-grid">
                  <div>
                    <span className="detail-label">Name</span>
                    <span className="detail-value">
                      {selectedBooking.name || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="detail-label">Email</span>
                    <span className="detail-value">
                      {selectedBooking.email || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="detail-label">Phone</span>
                    <span className="detail-value">
                      {selectedBooking.phone || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="detail-label">Preferred time</span>
                    <span className="detail-value">
                      {selectedBooking.preferredTime || '—'}
                    </span>
                  </div>
                </div>
                {selectedBooking.message && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <span className="detail-label">Message</span>
                    <p className="detail-message">
                      {selectedBooking.message}
                    </p>
                  </div>
                )}
              </div>

              <div className="admin-booking-modal-section admin-booking-quiz">
                <h4>
                  <i className="bi bi-question-circle" aria-hidden="true" />{' '}
                  Clarity Quiz
                </h4>
                {selectedBooking.quizAnswers?.stuckArea ||
                selectedBooking.quizAnswers?.patternDuration ||
                selectedBooking.quizAnswers?.investmentRange ? (
                  <div className="admin-quiz-answers">
                    <div className="admin-quiz-answer">
                      <span className="admin-quiz-q">1. Area of focus</span>
                      <span className="admin-quiz-a">
                        {selectedBooking.quizAnswers?.stuckArea || '—'}
                      </span>
                    </div>
                    <div className="admin-quiz-answer">
                      <span className="admin-quiz-q">2. Pattern duration</span>
                      <span className="admin-quiz-a">
                        {selectedBooking.quizAnswers?.patternDuration || '—'}
                      </span>
                    </div>
                    <div className="admin-quiz-answer">
                      <span className="admin-quiz-q">
                        3. Investment range
                      </span>
                      <span className="admin-quiz-a">
                        {selectedBooking.quizAnswers?.investmentRange || '—'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="admin-quiz-empty-text">
                    No quiz answers recorded for this booking.
                  </p>
                )}
              </div>

              <div className="admin-booking-modal-section">
                <h4>
                  <i className="bi bi-credit-card" aria-hidden="true" /> Payment
                </h4>
                <div className="admin-booking-detail-grid">
                  <div>
                    <span className="detail-label">Amount paid</span>
                    <span className="detail-value">
                      {selectedBooking.amountPaid
                        ? formatINR(selectedBooking.amountPaid)
                        : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="detail-label">Paid at</span>
                    <span className="detail-value">
                      {selectedBooking.paidAt
                        ? formatDateTime(selectedBooking.paidAt)
                        : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="detail-label">Razorpay Order ID</span>
                    <span className="detail-value detail-mono">
                      {selectedBooking.razorpayOrderId || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="detail-label">Razorpay Payment ID</span>
                    <span className="detail-value detail-mono">
                      {selectedBooking.razorpayPaymentId || '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="admin-booking-modal-foot">
              <button
                className="admin-secondary-btn"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}