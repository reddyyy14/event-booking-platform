import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Dashboard({ user, showToast, setActivePage }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserBookings = async () => {
    setLoading(true);
    try {
      const data = await api.bookings.listUser();
      setBookings(data.bookings);
    } catch (err) {
      showToast('Could not load bookings history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm('Are you sure you want to cancel this ticket booking? Your inventory will be refunded.');
    if (!confirmCancel) return;

    try {
      await api.bookings.cancel(bookingId);
      showToast('Booking cancelled successfully.', 'success');
      // Refresh list
      fetchUserBookings();
    } catch (err) {
      showToast(err.message || 'Failed to cancel booking.', 'error');
    }
  };

  const formatDate = (dateStr) => {
    try {
      const options = { month: 'short', day: 'numeric', year: 'numeric' };
      return new Date(dateStr).toLocaleDateString('en-US', options);
    } catch {
      return dateStr;
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>🎟️ Ticket Ledger</h1>
          <p style={styles.subtitle}>Manage your digital bookings, access QR codes, and check-in tickets.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setActivePage('home')}>
          Find More Events
        </button>
      </div>

      {loading ? (
        <div style={styles.loaderContainer}>
          <div style={styles.spinner} />
          <span style={{ color: 'var(--text-muted)' }}>Retrieving your booking ledger...</span>
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel animated-fade" style={styles.emptyPanel}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎫</div>
          <h3>No tickets booked yet</h3>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginTop: '6px', marginBottom: '24px' }}>
            You don't have any registered ticket bookings in your account portfolio.
          </p>
          <button className="btn btn-primary" onClick={() => setActivePage('home')}>
            Browse Live Events
          </button>
        </div>
      ) : (
        <div className="animated-fade" style={styles.list}>
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <div 
                key={booking.id} 
                className="concert-ticket" 
                style={{
                  ...styles.ticket,
                  opacity: isCancelled ? 0.55 : 1,
                  filter: isCancelled ? 'grayscale(30%)' : 'none'
                }}
              >
                {/* Left Side (Booking and Event info) */}
                <div className="ticket-left" style={styles.ticketLeft}>
                  <div style={styles.ticketHeader}>
                    <span className={`badge ${booking.event_category === 'Music' ? 'badge-music' : booking.event_category === 'Tech' ? 'badge-tech' : booking.event_category === 'Arts' ? 'badge-arts' : 'badge-sports'}`}>
                      {booking.event_category}
                    </span>
                    <span 
                      className={`badge ${isCancelled ? 'badge-danger' : 'badge-success'}`}
                      style={{ marginLeft: '10px' }}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h3 style={styles.eventTitle}>{booking.event_title}</h3>
                  <p style={styles.eventMeta}>📅 {formatDate(booking.event_date)} | 🕒 {booking.event_time}</p>
                  <p style={styles.eventMeta}>📍 {booking.event_location}</p>

                  {/* Multi-ticket Display */}
                  <div style={styles.ticketsSummary}>
                    <strong style={styles.summaryLabel}>ISSUED TICKETS ({booking.tickets_count}):</strong>
                    <div style={styles.ticketsGrid}>
                      {booking.tickets.map((tkt, idx) => (
                        <div key={tkt.id} style={styles.ticketPill}>
                          <span style={{ color: 'var(--secondary)' }}>🎫</span> {tkt.ticket_number} ({tkt.ticket_type})
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pricing and Action row */}
                  <div style={styles.footerRow}>
                    <div>
                      <span style={styles.cardLabel}>TOTAL PRICE</span>
                      <strong style={styles.totalPrice}>${parseFloat(booking.total_price).toFixed(2)}</strong>
                    </div>
                    
                    {!isCancelled && (
                      <button 
                        className="btn btn-danger" 
                        style={styles.cancelBtn}
                        onClick={() => handleCancelBooking(booking.id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Side (Visual QR Code stub) */}
                <div className="ticket-right" style={styles.ticketRight}>
                  {isCancelled ? (
                    <div style={styles.voidOverlay}>VOID</div>
                  ) : (
                    <>
                      {/* Standard SVG QR */}
                      <svg width="80" height="80" viewBox="0 0 100 100" style={{ marginBottom: '8px' }}>
                        <rect width="100" height="100" fill="transparent" />
                        <rect x="5" y="5" width="22" height="22" fill="#fff" />
                        <rect x="8" y="8" width="16" height="16" fill="#000" />
                        <rect x="11" y="11" width="10" height="10" fill="#fff" />
                        
                        <rect x="73" y="5" width="22" height="22" fill="#fff" />
                        <rect x="76" y="8" width="16" height="16" fill="#000" />
                        <rect x="79" y="11" width="10" height="10" fill="#fff" />
                        
                        <rect x="5" y="73" width="22" height="22" fill="#fff" />
                        <rect x="8" y="76" width="16" height="16" fill="#000" />
                        <rect x="11" y="79" width="10" height="10" fill="#fff" />

                        <rect x="35" y="15" width="15" height="10" fill="#fff" />
                        <rect x="40" y="35" width="25" height="5" fill="#fff" />
                        <rect x="15" y="45" width="10" height="10" fill="#fff" />
                        <rect x="35" y="45" width="10" height="10" fill="#fff" />
                        <rect x="55" y="55" width="15" height="20" fill="#fff" />
                        <rect x="75" y="45" width="10" height="15" fill="#fff" />
                        <rect x="75" y="75" width="15" height="15" fill="#fff" />
                        <rect x="40" y="80" width="10" height="10" fill="#fff" />
                      </svg>
                      <span style={styles.qrLabel}>TICKET #1 QR</span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: '40px 0 80px 0'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '40px'
  },
  title: {
    fontSize: '2rem',
    color: '#fff'
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
    marginTop: '4px'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  ticket: {
    marginBottom: '0px'
  },
  ticketLeft: {
    padding: '30px'
  },
  ticketHeader: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '16px'
  },
  eventTitle: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#fff',
    marginBottom: '8px'
  },
  eventMeta: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    marginBottom: '6px'
  },
  ticketsSummary: {
    marginTop: '20px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '16px'
  },
  summaryLabel: {
    display: 'block',
    fontSize: '0.72rem',
    color: 'var(--text-dim)',
    letterSpacing: '0.05em',
    marginBottom: '10px'
  },
  ticketsGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px'
  },
  ticketPill: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '0.75rem',
    fontFamily: 'monospace',
    color: 'var(--text-muted)'
  },
  footerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '24px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '16px'
  },
  cardLabel: {
    display: 'block',
    fontSize: '0.65rem',
    color: 'var(--text-dim)',
    letterSpacing: '0.08em',
    marginBottom: '2px'
  },
  totalPrice: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: 'var(--secondary)'
  },
  cancelBtn: {
    padding: '8px 16px',
    fontSize: '0.85rem'
  },
  // Ticket Right QR Code
  ticketRight: {
    background: 'rgba(255, 255, 255, 0.015)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '30px'
  },
  voidOverlay: {
    color: 'var(--danger)',
    border: '2px solid var(--danger)',
    borderRadius: '4px',
    padding: '6px 16px',
    fontFamily: 'var(--font-title)',
    fontSize: '1.2rem',
    fontWeight: '900',
    transform: 'rotate(-15deg)',
    letterSpacing: '0.1em'
  },
  qrLabel: {
    fontSize: '0.65rem',
    color: 'var(--text-dim)',
    fontWeight: '600',
    letterSpacing: '0.05em'
  },
  // Loader and Empty states
  loaderContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '120px 0',
    gap: '16px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(255, 255, 255, 0.05)',
    borderTop: '4px solid var(--primary)',
    borderRadius: '50%',
    animation: 'fadeIn 1s linear infinite'
  },
  emptyPanel: {
    padding: '60px 24px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  }
};
