import React, { useState } from 'react';
import api from '../api';

export default function BookingModal({ event, user, onClose, onBookingSuccess, showToast }) {
  const [step, setStep] = useState(1); // 1: Select tickets, 2: Mock Payment, 3: Success
  const [ticketCount, setTicketCount] = useState(1);
  const [ticketType, setTicketType] = useState('General');
  const [loading, setLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  // Mock Payment Card State
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const ticketPrice = parseFloat(event.price) * (ticketType === 'VIP' ? 1.5 : 1.0);
  const totalPrice = ticketPrice * ticketCount;

  const handleNextStep = () => {
    if (step === 1) {
      setStep(2);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (cardNumber.length < 16 || cardExpiry.length < 5 || cardCvv.length < 3) {
      showToast('Please fill out correct credit card details.', 'error');
      return;
    }

    setLoading(true);
    try {
      // API call to backend to book tickets
      const data = await api.bookings.create(event.id, ticketCount, ticketType);
      
      setBookingResult(data);
      showToast('Payment processed! Tickets booked.', 'success');
      setStep(3);
    } catch (err) {
      showToast(err.message || 'Booking failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div className="glass-panel" style={styles.modalContent}>
        {/* Header (Hide in success step) */}
        {step < 3 && (
          <div style={styles.header}>
            <h3 style={styles.title}>🎫 Book Tickets: {event.title}</h3>
            <button style={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
        )}

        {/* Step 1: Ticket Selection */}
        {step === 1 && (
          <div className="animated-fade" style={styles.stepContainer}>
            <div style={styles.infoSummary}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <img src={event.image_url} alt="" style={styles.thumb} />
                <div>
                  <h4 style={{ color: '#fff' }}>{event.title}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📅 {event.date} | 📍 {event.location}</p>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Ticket Class</label>
              <div style={styles.typeSelector}>
                <div 
                  style={{
                    ...styles.typeCard,
                    borderColor: ticketType === 'General' ? 'var(--primary)' : 'var(--border-color)',
                    background: ticketType === 'General' ? 'rgba(108, 92, 231, 0.08)' : 'rgba(0, 0, 0, 0.2)'
                  }}
                  onClick={() => setTicketType('General')}
                >
                  <div style={{ fontWeight: '700' }}>General Admission</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Standard Entrance</div>
                  <div style={styles.typePrice}>${parseFloat(event.price).toFixed(2)}</div>
                </div>

                <div 
                  style={{
                    ...styles.typeCard,
                    borderColor: ticketType === 'VIP' ? 'var(--secondary)' : 'var(--border-color)',
                    background: ticketType === 'VIP' ? 'rgba(232, 67, 147, 0.08)' : 'rgba(0, 0, 0, 0.2)'
                  }}
                  onClick={() => setTicketType('VIP')}
                >
                  <div style={{ fontWeight: '700', color: 'var(--secondary)' }}>👑 VIP Access</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Front Row + Lounge</div>
                  <div style={styles.typePrice}>${(parseFloat(event.price) * 1.5).toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Quantity (Max 10)</label>
              <select 
                className="form-input" 
                value={ticketCount}
                onChange={(e) => setTicketCount(parseInt(e.target.value, 10))}
              >
                {[...Array(Math.min(10, event.available_tickets))].map((_, i) => (
                  <option key={i+1} value={i+1}>{i+1} Ticket{i > 0 ? 's' : ''}</option>
                ))}
              </select>
            </div>

            <div style={styles.pricingPanel}>
              <div style={styles.pricingRow}>
                <span>{ticketType} Ticket (x{ticketCount})</span>
                <span>${(ticketPrice * ticketCount).toFixed(2)}</span>
              </div>
              <div style={styles.pricingRow}>
                <span>Service Fee</span>
                <span style={{ color: 'var(--success)' }}>FREE</span>
              </div>
              <hr style={styles.divider} />
              <div style={{ ...styles.pricingRow, fontWeight: '800', fontSize: '1.15rem', color: '#fff' }}>
                <span>Total Cost</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div style={styles.actions}>
              <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button className="btn btn-primary" onClick={handleNextStep}>Proceed to Checkout</button>
            </div>
          </div>
        )}

        {/* Step 2: Payment Simulation */}
        {step === 2 && (
          <div className="animated-fade" style={styles.stepContainer}>
            {/* Visual Credit Card */}
            <div style={styles.cardGraphic}>
              <div style={styles.cardChip}>📟</div>
              <div style={styles.cardNumberDisplay}>
                {cardNumber.padEnd(16, '•').replace(/(.{4})/g, '$1 ')}
              </div>
              <div style={styles.cardBottomRow}>
                <div>
                  <span style={styles.cardLabel}>CARDHOLDER</span>
                  <div style={styles.cardNameVal}>{user ? user.name : 'SAI CHARAN'}</div>
                </div>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <div>
                    <span style={styles.cardLabel}>EXPIRE</span>
                    <div style={styles.cardNameVal}>{cardExpiry || 'MM/YY'}</div>
                  </div>
                  <div>
                    <span style={styles.cardLabel}>CVV</span>
                    <div style={styles.cardNameVal}>{cardCvv || '•••'}</div>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handlePay} style={styles.form}>
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  maxLength="16"
                  placeholder="4000 1234 5678 9010" 
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    maxLength="5"
                    placeholder="MM/YY" 
                    value={cardExpiry}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      if (val.length > 2) {
                        val = val.substring(0,2) + '/' + val.substring(2,4);
                      }
                      setCardExpiry(val);
                    }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">CVV</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    maxLength="3"
                    placeholder="123" 
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    required
                  />
                </div>
              </div>

              <div style={styles.totalBanner}>
                <span>Authorized Amount:</span>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>

              <div style={styles.actions}>
                <button type="button" className="btn btn-secondary" disabled={loading} onClick={() => setStep(1)}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying transaction...' : 'Pay & Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Booking Success */}
        {step === 3 && bookingResult && (
          <div className="animated-fade" style={styles.successContainer}>
            <div style={styles.successIcon}>🎉</div>
            <h2 style={styles.successTitle}>Booking Confirmed!</h2>
            <p style={styles.successDesc}>Your tickets have been issued and registered on the blockchain ledger.</p>

            {/* Concert Ticket Card */}
            <div className="concert-ticket" style={styles.ticket}>
              <div className="ticket-left">
                <span className={`badge ${event.category === 'Music' ? 'badge-music' : event.category === 'Tech' ? 'badge-tech' : event.category === 'Arts' ? 'badge-arts' : 'badge-sports'}`} style={{ marginBottom: '8px' }}>
                  {event.category}
                </span>
                <h3 style={{ margin: '4px 0', fontSize: '1.25rem', color: '#fff' }}>{event.title}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📅 {event.date} at {event.time}</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📍 {event.location}</p>
                <div style={{ marginTop: '16px', display: 'flex', gap: '24px' }}>
                  <div>
                    <div style={styles.cardLabel}>CLASS</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '700', color: ticketType === 'VIP' ? 'var(--secondary)' : 'var(--text-main)' }}>{ticketType}</div>
                  </div>
                  <div>
                    <div style={styles.cardLabel}>QUANTITY</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '700' }}>{ticketCount} Ticket{ticketCount > 1 ? 's' : ''}</div>
                  </div>
                  <div>
                    <div style={styles.cardLabel}>ORDER NO</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', fontFamily: 'monospace' }}>#{bookingResult.booking.id}</div>
                  </div>
                </div>
              </div>
              <div className="ticket-right" style={{ background: 'rgba(108, 92, 231, 0.05)' }}>
                {/* SVG Mock QR Code */}
                <svg width="70" height="70" viewBox="0 0 100 100" style={{ marginBottom: '6px' }}>
                  <rect width="100" height="100" fill="transparent" />
                  {/* Outer Frame */}
                  <rect x="5" y="5" width="25" height="25" fill="#fff" />
                  <rect x="8" y="8" width="19" height="19" fill="#000" />
                  <rect x="12" y="12" width="11" height="11" fill="#fff" />
                  
                  <rect x="70" y="5" width="25" height="25" fill="#fff" />
                  <rect x="73" y="8" width="19" height="19" fill="#000" />
                  <rect x="77" y="12" width="11" height="11" fill="#fff" />
                  
                  <rect x="5" y="70" width="25" height="25" fill="#fff" />
                  <rect x="8" y="73" width="19" height="19" fill="#000" />
                  <rect x="12" y="77" width="11" height="11" fill="#fff" />

                  {/* Noise dots */}
                  <rect x="40" y="15" width="10" height="15" fill="#fff" />
                  <rect x="45" y="30" width="15" height="10" fill="#fff" />
                  <rect x="15" y="45" width="20" height="5" fill="#fff" />
                  <rect x="35" y="45" width="10" height="10" fill="#fff" />
                  <rect x="50" y="50" width="10" height="25" fill="#fff" />
                  <rect x="75" y="40" width="5" height="20" fill="#fff" />
                  <rect x="70" y="75" width="20" height="10" fill="#fff" />
                  <rect x="45" y="80" width="15" height="5" fill="#fff" />
                </svg>
                <div style={{ fontSize: '0.6rem', color: 'var(--text-dim)', textAlign: 'center', fontFamily: 'monospace' }}>
                  SCAN FOR ENTRY
                </div>
              </div>
            </div>

            <div style={styles.successActions}>
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  onBookingSuccess();
                  onClose();
                }}
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 5, 8, 0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '24px',
    backdropFilter: 'blur(8px)'
  },
  modalContent: {
    width: '100%',
    maxWidth: '560px',
    padding: '32px',
    animation: 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px'
  },
  title: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#fff'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '1.2rem',
    cursor: 'pointer'
  },
  stepContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  infoSummary: {
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid var(--border-color)',
    marginBottom: '8px'
  },
  thumb: {
    width: '50px',
    height: '50px',
    borderRadius: '8px',
    objectFit: 'cover'
  },
  typeSelector: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginTop: '6px'
  },
  typeCard: {
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  typePrice: {
    fontFamily: 'var(--font-title)',
    fontWeight: '800',
    fontSize: '1.2rem',
    marginTop: '4px',
    color: '#fff'
  },
  pricingPanel: {
    background: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  pricingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
    color: 'var(--text-muted)'
  },
  divider: {
    border: 'none',
    borderTop: '1px solid var(--border-color)',
    margin: '4px 0'
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px'
  },
  // Payment card graphics
  cardGraphic: {
    background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
    borderRadius: '14px',
    padding: '24px',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: '180px',
    boxShadow: '0 8px 25px rgba(108, 92, 231, 0.3)',
    marginBottom: '20px',
    position: 'relative',
    overflow: 'hidden'
  },
  cardChip: {
    fontSize: '1.6rem'
  },
  cardNumberDisplay: {
    fontFamily: 'monospace',
    fontSize: '1.35rem',
    letterSpacing: '0.1em',
    wordSpacing: '0.15em',
    textAlign: 'center',
    margin: '12px 0'
  },
  cardBottomRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end'
  },
  cardLabel: {
    display: 'block',
    fontSize: '0.65rem',
    letterSpacing: '0.08em',
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: '2px',
    fontFamily: 'var(--font-title)'
  },
  cardNameVal: {
    fontSize: '0.85rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  totalBanner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(10, 11, 16, 0.4)',
    borderRadius: '10px',
    padding: '12px 16px',
    fontSize: '0.95rem',
    border: '1px solid var(--border-color)',
    marginBottom: '8px'
  },
  // Success styles
  successContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '16px 0',
    textAlign: 'center'
  },
  successIcon: {
    fontSize: '3rem',
    marginBottom: '16px',
    animation: 'pulseNeon 2s infinite'
  },
  successTitle: {
    fontSize: '1.8rem',
    color: '#fff',
    marginBottom: '8px'
  },
  successDesc: {
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
    maxWidth: '380px',
    marginBottom: '32px'
  },
  ticket: {
    textAlign: 'left',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
    maxWidth: '460px',
    marginBottom: '32px'
  },
  successActions: {
    width: '100%'
  }
};
