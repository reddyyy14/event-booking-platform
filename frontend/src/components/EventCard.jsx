import React from 'react';

export default function EventCard({ event, onViewDetails }) {
  const { id, title, category, date, price, total_tickets, available_tickets, image_url, location } = event;

  // Format Date (e.g. Jul 15, 2026)
  const formatDate = (dateStr) => {
    try {
      const options = { month: 'short', day: 'numeric', year: 'numeric' };
      return new Date(dateStr).toLocaleDateString('en-US', options);
    } catch {
      return dateStr;
    }
  };

  const remainingPercent = (available_tickets / total_tickets) * 100;
  const isSoldOut = available_tickets === 0;
  const isUrgent = available_tickets > 0 && available_tickets < 15;

  // Choose badge class
  const getBadgeClass = (cat) => {
    const c = cat.toLowerCase();
    if (c === 'music') return 'badge-music';
    if (c === 'tech') return 'badge-tech';
    if (c === 'arts') return 'badge-arts';
    if (c === 'sports') return 'badge-sports';
    return 'badge-music';
  };

  return (
    <div className="glass-panel animated-fade" style={styles.card}>
      {/* Event Image */}
      <div style={styles.imageContainer}>
        <img 
          src={image_url} 
          alt={title} 
          style={{
            ...styles.image,
            filter: isSoldOut ? 'grayscale(80%) brightness(50%)' : 'none'
          }} 
        />
        <div style={styles.badgeOverlay}>
          <span className={`badge ${getBadgeClass(category)}`}>{category}</span>
        </div>
        {isSoldOut ? (
          <div style={styles.soldOutBadge}>Sold Out</div>
        ) : isUrgent ? (
          <div style={styles.urgentBadge}>Only {available_tickets} Left!</div>
        ) : null}
      </div>

      {/* Card Content */}
      <div style={styles.content}>
        <div style={styles.metaRow}>
          <span style={styles.date}>📅 {formatDate(date)}</span>
          <span style={styles.price}>
            {parseFloat(price) === 0 ? 'Free' : `$${parseFloat(price).toFixed(2)}`}
          </span>
        </div>

        <h3 style={styles.title} onClick={() => onViewDetails(id)}>{title}</h3>
        
        <p style={styles.location}>📍 {location}</p>

        {/* Tickets Bar */}
        <div style={styles.ticketsContainer}>
          <div style={styles.ticketsLabel}>
            <span>Tickets Available</span>
            <span>{available_tickets} / {total_tickets}</span>
          </div>
          <div style={styles.progressBarBg}>
            <div 
              style={{
                ...styles.progressBarFill,
                width: `${remainingPercent}%`,
                backgroundColor: isSoldOut 
                  ? 'var(--danger)' 
                  : remainingPercent < 15 
                    ? '#ff7675' 
                    : 'var(--primary)'
              }} 
            />
          </div>
        </div>

        {/* Action Button */}
        <button 
          className={`btn ${isSoldOut ? 'btn-secondary' : 'btn-primary'}`} 
          style={styles.actionBtn}
          onClick={() => onViewDetails(id)}
          disabled={isSoldOut}
        >
          {isSoldOut ? 'Sold Out' : 'Get Tickets'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    height: '100%'
  },
  imageContainer: {
    height: '190px',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#141621'
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s ease'
  },
  badgeOverlay: {
    position: 'absolute',
    top: '12px',
    left: '12px'
  },
  soldOutBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: 'var(--danger)',
    color: '#fff',
    padding: '4px 12px',
    borderRadius: '6px',
    fontFamily: 'var(--font-title)',
    fontSize: '0.75rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  urgentBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: 'rgba(232, 67, 147, 0.9)',
    color: '#fff',
    padding: '4px 12px',
    borderRadius: '6px',
    fontFamily: 'var(--font-title)',
    fontSize: '0.75rem',
    fontWeight: '700',
    boxShadow: '0 0 10px rgba(232, 67, 147, 0.4)'
  },
  content: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    flex: '1'
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px'
  },
  date: {
    fontSize: '0.85rem',
    fontWeight: '500',
    color: 'var(--text-muted)'
  },
  price: {
    fontFamily: 'var(--font-title)',
    fontSize: '1.1rem',
    fontWeight: '800',
    color: 'var(--secondary)'
  },
  title: {
    fontSize: '1.2rem',
    lineHeight: '1.4',
    marginBottom: '8px',
    cursor: 'pointer',
    color: '#fff',
    transition: 'color 0.2s ease'
  },
  location: {
    fontSize: '0.85rem',
    color: 'var(--text-dim)',
    marginBottom: '20px'
  },
  ticketsContainer: {
    marginTop: 'auto',
    marginBottom: '20px'
  },
  ticketsLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginBottom: '6px',
    fontWeight: '500'
  },
  progressBarBg: {
    height: '6px',
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    borderRadius: '10px',
    transition: 'width 0.4s ease'
  },
  actionBtn: {
    width: '100%'
  }
};
