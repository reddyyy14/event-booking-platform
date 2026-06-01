import React, { useState, useEffect } from 'react';
import api from '../api';
import EventCard from '../components/EventCard';

export default function Home({ onViewDetails, showToast }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await api.events.list(category, search);
      setEvents(data.events);
    } catch (err) {
      showToast('Could not fetch events. Please check connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search input
    const delayDebounce = setTimeout(() => {
      fetchEvents();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [category, search]);

  const categories = [
    { name: 'All Events', value: '' },
    { name: 'Music 🎸', value: 'Music' },
    { name: 'Tech 💻', value: 'Tech' },
    { name: 'Arts 🎨', value: 'Arts' },
    { name: 'Sports ⚽', value: 'Sports' }
  ];

  return (
    <div style={styles.page}>
      {/* Hero Header */}
      <section style={styles.hero}>
        <h1 style={styles.heroTitle}>
          Unlock <span style={{ color: 'var(--primary)' }}>Epic</span> Experiences
        </h1>
        <p style={styles.heroSub}>
          Secure instant tickets to the hottest music concerts, technology summits, live sports, and art exhibitions in the city.
        </p>
      </section>

      {/* Filter Toolbar */}
      <div className="glass-panel" style={styles.toolbar}>
        {/* Search */}
        <div style={styles.searchBox}>
          <span style={styles.searchIcon}>🔍</span>
          <input
            type="text"
            className="form-input"
            style={styles.searchInput}
            placeholder="Search events by title, keyword, or artist..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category Tabs */}
        <div style={styles.categoriesRow}>
          {categories.map((cat) => (
            <button
              key={cat.name}
              style={{
                ...styles.catTab,
                background: category === cat.value ? 'var(--primary)' : 'rgba(255, 255, 255, 0.03)',
                borderColor: category === cat.value ? 'var(--primary)' : 'var(--border-color)',
                color: category === cat.value ? '#fff' : 'var(--text-muted)'
              }}
              onClick={() => setCategory(cat.value)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div style={styles.loaderContainer}>
          <div style={styles.spinner} />
          <span style={{ color: 'var(--text-muted)' }}>Searching database...</span>
        </div>
      ) : events.length === 0 ? (
        <div className="glass-panel" style={styles.emptyPanel}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
          <h3>No events found</h3>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginTop: '6px' }}>
            Try refining your search terms or selecting a different category filter.
          </p>
        </div>
      ) : (
        <div className="grid-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: '40px 0 80px 0'
  },
  hero: {
    textAlign: 'center',
    marginBottom: '48px',
    animation: 'fadeIn 0.5s ease'
  },
  heroTitle: {
    fontSize: '3rem',
    fontWeight: '800',
    color: '#fff',
    lineHeight: '1.2',
    marginBottom: '16px'
  },
  heroSub: {
    color: 'var(--text-muted)',
    fontSize: '1.1rem',
    maxWidth: '640px',
    margin: '0 auto',
    lineHeight: '1.6'
  },
  toolbar: {
    padding: '24px',
    marginBottom: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  searchBox: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    color: 'var(--text-muted)',
    zIndex: 2
  },
  searchInput: {
    paddingLeft: '48px'
  },
  categoriesRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px'
  },
  catTab: {
    border: '1px solid transparent',
    padding: '8px 18px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
    transition: 'all 0.25s ease',
    fontFamily: 'var(--font-title)'
  },
  loaderContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 0',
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
