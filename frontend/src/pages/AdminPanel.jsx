import React, { useState, useEffect } from 'react';
import api from '../api';

export default function AdminPanel({ showToast, setActivePage }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('events'); // events, sales, bookings
  
  // Event Form Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null); // null for CREATE, event object for EDIT

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('49.99');
  const [totalTickets, setTotalTickets] = useState('200');
  const [category, setCategory] = useState('Music');
  const [imageUrl, setImageUrl] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.bookings.getAdminStats();
      setStats(data.stats);
    } catch (err) {
      showToast('Error compiling platform statistics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingEvent(null);
    setTitle('');
    setDescription('');
    setDate('');
    setTime('');
    setLocation('');
    setPrice('49.99');
    setTotalTickets('200');
    setCategory('Music');
    setImageUrl('');
    setShowModal(true);
  };

  const handleOpenEditModal = (event) => {
    setEditingEvent(event);
    setTitle(event.title);
    setDescription(event.description);
    setDate(event.date.split('T')[0]); // format date to yyyy-MM-dd
    setTime(event.time);
    setLocation(event.location);
    setPrice(event.price.toString());
    setTotalTickets(event.total_tickets.toString());
    setCategory(event.category);
    setImageUrl(event.image_url || '');
    setShowModal(true);
  };

  const handleDeleteEvent = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to permanently delete this event? This will erase all matching bookings.');
    if (!confirmDelete) return;

    try {
      await api.events.delete(id);
      showToast('Event deleted successfully.', 'success');
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Deletion failed.', 'error');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const eventData = {
      title,
      description,
      date,
      time,
      location,
      price: parseFloat(price),
      total_tickets: parseInt(totalTickets, 10),
      category,
      image_url: imageUrl.trim() || undefined
    };

    try {
      if (editingEvent) {
        // Edit update API
        await api.events.update(editingEvent.id, eventData);
        showToast('Event updated successfully!', 'success');
      } else {
        // Create insert API
        await api.events.create(eventData);
        showToast('Event created successfully!', 'success');
      }
      setShowModal(false);
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to save event.', 'error');
    }
  };

  // Image preset links helper
  const applyImagePreset = (url) => {
    setImageUrl(url);
    showToast('Image preset applied!', 'info');
  };

  const imagePresets = [
    { name: 'Concert 🎸', url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80' },
    { name: 'Conference 💻', url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80' },
    { name: 'Art Gallery 🎨', url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80' },
    { name: 'Sports Stadium ⚽', url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80' }
  ];

  if (loading || !stats) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.spinner} />
        <span style={{ color: 'var(--text-muted)' }}>Compiling sales reports & metrics...</span>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Title Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>👑 Organizer Console</h1>
          <p style={styles.subtitle}>Supervise events inventory, view sales metrics, and review transactions ledger.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          + Create New Event
        </button>
      </div>

      {/* Analytics Summary widgets */}
      <section style={styles.metricsGrid}>
        <div className="glass-panel" style={styles.metricCard}>
          <span style={styles.metricIcon}>💰</span>
          <div>
            <span style={styles.metricLabel}>Total Revenue</span>
            <div style={styles.metricVal}>${stats.totalRevenue.toFixed(2)}</div>
          </div>
        </div>

        <div className="glass-panel" style={styles.metricCard}>
          <span style={styles.metricIcon}>🎟️</span>
          <div>
            <span style={styles.metricLabel}>Tickets Sold</span>
            <div style={styles.metricVal}>{stats.totalTicketsSold}</div>
          </div>
        </div>

        <div className="glass-panel" style={styles.metricCard}>
          <span style={styles.metricIcon}>📅</span>
          <div>
            <span style={styles.metricLabel}>Active Events</span>
            <div style={styles.metricVal}>{stats.totalEvents}</div>
          </div>
        </div>

        <div className="glass-panel" style={styles.metricCard}>
          <span style={styles.metricIcon}>👥</span>
          <div>
            <span style={styles.metricLabel}>Total Customers</span>
            <div style={styles.metricVal}>{stats.totalUsers}</div>
          </div>
        </div>
      </section>

      {/* Tabs Selector */}
      <div style={styles.tabsRow}>
        <button 
          style={{ ...styles.tab, borderBottom: activeTab === 'events' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'events' ? '#fff' : 'var(--text-muted)' }}
          onClick={() => setActiveTab('events')}
        >
          Manage Events
        </button>
        <button 
          style={{ ...styles.tab, borderBottom: activeTab === 'sales' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'sales' ? '#fff' : 'var(--text-muted)' }}
          onClick={() => setActiveTab('sales')}
        >
          Sales Summary
        </button>
        <button 
          style={{ ...styles.tab, borderBottom: activeTab === 'bookings' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'bookings' ? '#fff' : 'var(--text-muted)' }}
          onClick={() => setActiveTab('bookings')}
        >
          Transactions Ledger
        </button>
      </div>

      {/* Tab Panel 1: Manage Events */}
      {activeTab === 'events' && (
        <div className="glass-panel animated-fade" style={styles.panelContent}>
          <h3 style={styles.panelTitle}>Active Events Schedule</h3>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Event Details</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Ticket Price</th>
                <th style={styles.th}>Availability</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stats.eventSales.map((event) => (
                <tr key={event.id} style={styles.tableRow}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: '700', color: '#fff' }}>{event.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{event.category}</div>
                  </td>
                  <td style={styles.td}>
                    <span className={`badge ${event.category === 'Music' ? 'badge-music' : event.category === 'Tech' ? 'badge-tech' : event.category === 'Arts' ? 'badge-arts' : 'badge-sports'}`}>
                      {event.category}
                    </span>
                  </td>
                  <td style={styles.td}><strong style={{ color: 'var(--secondary)' }}>${parseFloat(event.price).toFixed(2)}</strong></td>
                  <td style={styles.td}>
                    <div style={{ fontSize: '0.85rem' }}>{event.available_tickets} / {event.total_tickets} left</div>
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-outline" style={styles.actionBtn} onClick={() => handleOpenEditModal(event)}>
                        Edit
                      </button>
                      <button className="btn btn-danger" style={styles.actionBtn} onClick={() => handleDeleteEvent(event.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab Panel 2: Sales Summary Table */}
      {activeTab === 'sales' && (
        <div className="glass-panel animated-fade" style={styles.panelContent}>
          <h3 style={styles.panelTitle}>Revenue and Capacity Allocation</h3>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Event Title</th>
                <th style={styles.th}>Tickets Sold</th>
                <th style={styles.th}>Capacity Booked</th>
                <th style={styles.th}>Gross Revenue</th>
              </tr>
            </thead>
            <tbody>
              {stats.eventSales.map((event) => {
                const soldCount = parseInt(event.tickets_sold, 10);
                const percentBooked = ((soldCount) / event.total_tickets) * 100;
                return (
                  <tr key={event.id} style={styles.tableRow}>
                    <td style={{ ...styles.td, fontWeight: '700', color: '#fff' }}>{event.title}</td>
                    <td style={styles.td}>{soldCount} Tickets</td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={styles.progressBg}>
                          <div style={{ ...styles.progressFill, width: `${percentBooked}%`, backgroundColor: 'var(--primary)' }} />
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{percentBooked.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td style={styles.td}><strong style={{ color: 'var(--success)' }}>${parseFloat(event.event_revenue).toFixed(2)}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab Panel 3: Transactions Ledger */}
      {activeTab === 'bookings' && (
        <div className="glass-panel animated-fade" style={styles.panelContent}>
          <h3 style={styles.panelTitle}>Platform Transactions Journal</h3>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Event</th>
                <th style={styles.th}>Tickets</th>
                <th style={styles.th}>Total Price</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentBookings.map((b) => (
                <tr key={b.id} style={styles.tableRow}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: '700', color: '#fff' }}>{b.user_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{b.user_email}</div>
                  </td>
                  <td style={{ ...styles.td, color: 'var(--text-muted)' }}>{b.event_title}</td>
                  <td style={styles.td}>{b.tickets_count} Ticket{b.tickets_count > 1 ? 's' : ''}</td>
                  <td style={styles.td}><strong style={{ color: 'var(--secondary)' }}>${parseFloat(b.total_price).toFixed(2)}</strong></td>
                  <td style={styles.td}>
                    <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CRUD Events Form Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div className="glass-panel" style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ color: '#fff' }}>{editingEvent ? '📝 Edit Event Coordinates' : '🌱 Create New Event'}</h3>
              <button style={styles.closeBtn} onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleFormSubmit} style={styles.form}>
              <div style={styles.formRow}>
                <div className="form-group">
                  <label className="form-label">Event Title</label>
                  <input type="text" className="form-input" placeholder="Summer Electro Bash" value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Music">Music 🎸</option>
                    <option value="Tech">Tech 💻</option>
                    <option value="Arts">Arts 🎨</option>
                    <option value="Sports">Sports ⚽</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Event Description</label>
                <textarea className="form-input" rows="3" placeholder="Describe the event, attractions, schedule, etc..." value={description} onChange={(e) => setDescription(e.target.value)} required style={{ resize: 'none' }} />
              </div>

              <div style={styles.formRow}>
                <div className="form-group">
                  <label className="form-label">Event Date</label>
                  <input type="date" className="form-input" value={date} onChange={(e) => setDate(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Event Time</label>
                  <input type="text" className="form-input" placeholder="19:00 - 22:30" value={time} onChange={(e) => setTime(e.target.value)} required />
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group">
                  <label className="form-label">Price (Standard admission)</label>
                  <input type="number" step="0.01" min="0" className="form-input" value={price} onChange={(e) => setPrice(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Ticket Capacity</label>
                  <input type="number" min="1" className="form-input" value={totalTickets} onChange={(e) => setTotalTickets(e.target.value)} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Venue Location</label>
                <input type="text" className="form-input" placeholder="Grand Arena Hall, New York" value={location} onChange={(e) => setLocation(e.target.value)} required />
              </div>

              {/* Graphic Banner presets */}
              <div className="form-group">
                <label className="form-label">Banner Image URL</label>
                <input type="url" className="form-input" placeholder="https://unsplash.com/your-image.jpg" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                
                <div style={styles.presetContainer}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Presets: </span>
                  {imagePresets.map((preset) => (
                    <button key={preset.name} type="button" style={styles.presetBtn} onClick={() => applyImagePreset(preset.url)}>
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div style={styles.modalActions}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEvent ? 'Save Changes' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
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
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '20px',
    marginBottom: '40px'
  },
  metricCard: {
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  metricIcon: {
    fontSize: '2.2rem'
  },
  metricLabel: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '4px'
  },
  metricVal: {
    fontFamily: 'var(--font-title)',
    fontSize: '1.45rem',
    fontWeight: '800',
    color: '#fff'
  },
  tabsRow: {
    display: 'flex',
    gap: '24px',
    borderBottom: '1px solid var(--border-color)',
    marginBottom: '24px'
  },
  tab: {
    background: 'none',
    border: 'none',
    padding: '12px 6px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'var(--font-title)',
    transition: 'all 0.2s ease'
  },
  panelContent: {
    padding: '30px',
    overflowX: 'auto'
  },
  panelTitle: {
    fontSize: '1.2rem',
    color: '#fff',
    marginBottom: '20px'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  tableHeaderRow: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
  },
  th: {
    padding: '12px 16px',
    color: 'var(--text-dim)',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: '700'
  },
  tableRow: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
    transition: 'background 0.2s ease'
  },
  td: {
    padding: '16px',
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    verticalAlign: 'middle'
  },
  actionBtn: {
    padding: '6px 12px',
    fontSize: '0.8rem'
  },
  progressBg: {
    width: '100px',
    height: '6px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: '10px'
  },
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
  // Modal styles
  modalOverlay: {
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
    maxWidth: '640px',
    padding: '32px',
    animation: 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
    overflowY: 'auto',
    maxHeight: '90vh'
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '1.2rem',
    cursor: 'pointer'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px'
  },
  presetContainer: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '6px'
  },
  presetBtn: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-color)',
    color: 'var(--text-muted)',
    borderRadius: '4px',
    padding: '3px 8px',
    fontSize: '0.72rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '12px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px'
  }
};
