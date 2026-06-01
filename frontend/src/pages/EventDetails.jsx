import React, { useState, useEffect } from 'react';
import api from '../api';
import BookingModal from '../components/BookingModal';

export default function EventDetails({ eventId, user, setActivePage, showToast, onBookingSuccess }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const fetchEventDetails = async () => {
    setLoading(true);
    try {
      const data = await api.events.get(eventId);
      setEvent(data.event);
    } catch (err) {
      showToast('Failed to fetch event details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventDetails();
  }, [eventId]);

  const formatDate = (dateStr) => {
    try {
      const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
      return new Date(dateStr).toLocaleDateString('en-US', options);
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.spinner} />
        <span style={{ color: 'var(--text-muted)' }}>Loading event coordinates...</span>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="glass-panel" style={styles.errorPanel}>
        <h2>Event Not Found</h2>
        <p style={{ margin: '12px 0 24px 0', color: 'var(--text-muted)' }}>
          The requested event coordinates could not be loaded. It may have been deleted or archived.
        </p>
        <button className="btn btn-primary" onClick={() => setActivePage('home')}>
          Back to Events
        </button>
      </div>
    );
  }

  const isSoldOut = event.available_tickets === 0;

  return (
    <div style={styles.page}>
      {/* Back navigation */}
      <button className="btn btn-secondary" style={styles.backBtn} onClick={() => setActivePage('home')}>
        ← Back to Browse
      </button>

      <div style={styles.layout}>
        {/* Left Side: Event Details */}
        <div style={styles.detailsCol}>
          {/* Main Visual Image Banner */}
          <div style={styles.bannerContainer}>
            <img src={event.image_url} alt={event.title} style={styles.bannerImg} />
            <div style={styles.imageOverlay} />
            <div style={styles.categoryTag}>
              <span className={`badge ${event.category === 'Music' ? 'badge-music' : event.category === 'Tech' ? 'badge-tech' : event.category === 'Arts' ? 'badge-arts' : 'badge-sports'}`}>
                {event.category}
              </span>
            </div>
          </div>

          <h1 style={styles.title}>{event.title}</h1>
          
          <div style={styles.metaPanel}>
            <div style={styles.metaItem}>
              <span style={styles.metaIcon}>📅</span>
              <div>
                <strong style={styles.metaLabel}>Date & Time</strong>
                <div style={styles.metaValue}>{formatDate(event.date)}</div>
                <div style={{ ...styles.metaValue, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{event.time}</div>
              </div>
            </div>

            <div style={styles.metaItem}>
              <span style={styles.metaIcon}>📍</span>
              <div>
                <strong style={styles.metaLabel}>Location / Venue</strong>
                <div style={styles.metaValue}>{event.location}</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div style={styles.descriptionSection}>
            <h3 style={styles.sectionTitle}>About This Event</h3>
            <p style={styles.descriptionText}>{event.description}</p>
          </div>
        </div>

        {/* Right Side: Ticket Booking Card */}
        <div style={styles.sidebarCol}>
          <div className="glass-panel" style={styles.bookingCard}>
            <h3 style={styles.sidebarTitle}>Ticket Registry</h3>
            
            <div style={styles.priceContainer}>
              <span style={styles.priceLabel}>Admit One Standard</span>
              <strong style={styles.priceValue}>
                {parseFloat(event.price) === 0 ? 'Free' : `$${parseFloat(event.price).toFixed(2)}`}
              </strong>
            </div>

            <div style={styles.stockPanel}>
              <div style={styles.stockTextRow}>
                <span>Availability Status</span>
                <strong>{isSoldOut ? 'SOLD OUT' : `${event.available_tickets} Tickets Left`}</strong>
              </div>
              <div style={styles.progressBg}>
                <div 
                  style={{
                    ...styles.progressFill,
                    width: `${(event.available_tickets / event.total_tickets) * 100}%`,
                    backgroundColor: isSoldOut ? 'var(--danger)' : 'var(--primary)'
                  }} 
                />
              </div>
            </div>

            {/* CTA action */}
            {user ? (
              <button 
                className="btn btn-primary" 
                style={styles.bookBtn}
                onClick={() => setShowBookingModal(true)}
                disabled={isSoldOut}
              >
                {isSoldOut ? 'Registration Closed' : 'Book Tickets Now'}
              </button>
            ) : (
              <button 
                className="btn btn-primary" 
                style={styles.bookBtn}
                onClick={() => {
                  showToast('Please sign in to register tickets.', 'info');
                  setActivePage('auth');
                }}
                disabled={isSoldOut}
              >
                {isSoldOut ? 'Sold Out' : 'Sign in to Purchase'}
              </button>
            )}

            <div style={styles.features}>
              <div style={styles.featureItem}>⚡ Instant Digital Delivery</div>
              <div style={styles.featureItem}>🛡️ Verified Secure Checkout</div>
              <div style={styles.featureItem}>🎟️ Dynamic SVG QR Check-in Codes</div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Checkout Modal */}
      {showBookingModal && (
        <BookingModal
          event={event}
          user={user}
          onClose={() => setShowBookingModal(false)}
          onBookingSuccess={onBookingSuccess}
          showToast={showToast}
        />
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: '30px 0 80px 0',
    animation: 'fadeIn 0.4s ease'
  },
  backBtn: {
    marginBottom: '24px'
  },
  layout: {
    display: 'flex',
    gap: '40px',
    alignItems: 'flex-start'
  },
  detailsCol: {
    flex: 2
  },
  sidebarCol: {
    flex: 1,
    position: 'sticky',
    top: '100px'
  },
  bannerContainer: {
    position: 'relative',
    borderRadius: '16px',
    overflow: 'hidden',
    height: '320px',
    marginBottom: '32px',
    border: '1px solid var(--border-color)',
    boxShadow: 'var(--shadow-md)'
  },
  bannerImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(10,11,16,0.9) 100%)'
  },
  categoryTag: {
    position: 'absolute',
    top: '20px',
    left: '20px'
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: '#fff',
    lineHeight: '1.2',
    marginBottom: '24px'
  },
  metaPanel: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '32px'
  },
  metaItem: {
    display: 'flex',
    gap: '16px'
  },
  metaIcon: {
    fontSize: '1.6rem',
    marginTop: '2px'
  },
  metaLabel: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'var(--text-dim)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '4px'
  },
  metaValue: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-main)'
  },
  descriptionSection: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '32px'
  },
  sectionTitle: {
    fontSize: '1.4rem',
    marginBottom: '16px',
    color: '#fff'
  },
  descriptionText: {
    color: 'var(--text-muted)',
    fontSize: '1.02rem',
    lineHeight: '1.7',
    whiteSpace: 'pre-wrap'
  },
  // Sidebar booking card
  bookingCard: {
    padding: '30px',
    width: '100%'
  },
  sidebarTitle: {
    fontSize: '1.2rem',
    marginBottom: '20px',
    color: '#fff',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px'
  },
  priceContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  priceLabel: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)'
  },
  priceValue: {
    fontFamily: 'var(--font-title)',
    fontSize: '1.6rem',
    fontWeight: '800',
    color: 'var(--secondary)'
  },
  stockPanel: {
    marginBottom: '24px'
  },
  stockTextRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    marginBottom: '8px',
    fontWeight: '500'
  },
  progressBg: {
    height: '6px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: '10px'
  },
  bookBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '1.05rem',
    marginBottom: '24px'
  },
  features: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px'
  },
  featureItem: {
    fontSize: '0.8rem',
    color: 'var(--text-dim)',
    fontWeight: '500'
  },
  // Loader and Error styles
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
  errorPanel: {
    padding: '60px 24px',
    textAlign: 'center',
    maxWidth: '500px',
    margin: '80px auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  }
};

// Responsive handling helper (Sidebar drops down)
const updateResponsiveStyles = () => {
  if (typeof window !== 'undefined' && window.innerWidth <= 768) {
    styles.layout.flexDirection = 'column';
    styles.sidebarCol.position = 'static';
  } else {
    styles.layout.flexDirection = 'row';
    styles.sidebarCol.position = 'sticky';
  }
};
if (typeof window !== 'undefined') {
  window.addEventListener('resize', updateResponsiveStyles);
  updateResponsiveStyles();
}
