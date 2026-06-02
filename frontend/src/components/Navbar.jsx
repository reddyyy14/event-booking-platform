import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Navbar({ user, onLogout, activePage, setActivePage, showToast }) {
  const [showConfig, setShowConfig] = useState(false);
  const [backendUrl, setBackendUrl] = useState(api.getBackendUrl());
  const [apiStatus, setApiStatus] = useState('checking'); // checking, online, offline

  // Poll backend health status
  const checkApiHealth = async () => {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 3000);
      
      const res = await fetch(`${api.getBackendUrl()}/api/events`, { 
        signal: controller.signal,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });
      clearTimeout(id);
      
      if (res.ok) {
        setApiStatus('online');
      } else {
        setApiStatus('offline');
      }
    } catch {
      setApiStatus('offline');
    }
  };

  useEffect(() => {
    checkApiHealth();
    // Poll status every 10 seconds
    const interval = setInterval(checkApiHealth, 10000);
    return () => clearInterval(interval);
  }, [backendUrl]);

  const handleSaveConfig = (e) => {
    e.preventDefault();
    api.setCustomBackendUrl(backendUrl);
    setShowConfig(false);
    showToast('Backend connection updated!', 'success');
    checkApiHealth();
  };

  const handleResetConfig = () => {
    api.setCustomBackendUrl('');
    setBackendUrl('http://localhost:5000');
    setShowConfig(false);
    showToast('Reset to default (localhost:5000)', 'info');
    setTimeout(checkApiHealth, 100);
  };

  return (
    <>
      <header style={styles.header}>
        <div className="container" style={styles.container}>
          {/* Logo */}
          <div style={styles.logo} onClick={() => setActivePage('home')}>
            <span style={styles.logoIcon}>🎟️</span>
            <span style={styles.logoText}>Neon<span style={{ color: 'var(--secondary)' }}>Pass</span></span>
          </div>

          {/* Navigation Links */}
          <nav style={styles.nav}>
            <button 
              className="btn btn-secondary" 
              style={activePage === 'home' ? styles.activeLink : styles.navLink}
              onClick={() => setActivePage('home')}
            >
              Events
            </button>

            {user ? (
              <>
                <button 
                  className="btn btn-secondary" 
                  style={activePage === 'dashboard' ? styles.activeLink : styles.navLink}
                  onClick={() => setActivePage('dashboard')}
                >
                  My Bookings
                </button>

                {user.role === 'admin' && (
                  <button 
                    className="btn btn-secondary" 
                    style={activePage === 'admin' ? styles.activeLink : styles.navLink}
                    onClick={() => setActivePage('admin')}
                  >
                    Admin Panel
                  </button>
                )}
              </>
            ) : null}
          </nav>

          {/* User Controls and Server Status */}
          <div style={styles.controls}>
            {/* API Connection Indicator */}
            <div 
              style={{
                ...styles.statusIndicator,
                backgroundColor: apiStatus === 'online' ? 'rgba(0, 184, 148, 0.15)' : apiStatus === 'offline' ? 'rgba(214, 48, 49, 0.15)' : 'rgba(241, 196, 15, 0.15)',
                borderColor: apiStatus === 'online' ? 'var(--success)' : apiStatus === 'offline' ? 'var(--danger)' : 'var(--warning)',
                color: apiStatus === 'online' ? '#55efc4' : apiStatus === 'offline' ? '#ff7675' : '#ffeaa7'
              }}
              onClick={() => setShowConfig(true)}
              title="Click to configure backend URL"
            >
              <span style={{
                ...styles.statusDot,
                backgroundColor: apiStatus === 'online' ? 'var(--success)' : apiStatus === 'offline' ? 'var(--danger)' : 'var(--warning)'
              }} />
              <span style={styles.statusText}>
                {apiStatus === 'online' ? 'API connected' : apiStatus === 'offline' ? 'API offline' : 'Connecting...'}
              </span>
            </div>

            {user ? (
              <div style={styles.userProfile}>
                <span style={styles.userName}>Hi, {user.name}</span>
                {user.role === 'admin' && <span style={styles.adminTag}>Admin</span>}
                <button className="btn btn-danger" style={styles.btnSmall} onClick={onLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <button className="btn btn-primary" onClick={() => setActivePage('auth')}>
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Backend URL Config Modal */}
      {showConfig && (
        <div style={styles.modalOverlay}>
          <div className="glass-panel" style={styles.modalContent}>
            <h3 style={styles.modalTitle}>📡 Backend Connection Manager</h3>
            <p style={styles.modalDesc}>
              Set up your backend API endpoint. Useful when using <strong>ngrok</strong> to expose your local server.
            </p>

            <form onSubmit={handleSaveConfig} style={styles.form}>
              <div className="form-group">
                <label className="form-label">Backend Base API URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="http://localhost:5000 or https://xyz.ngrok-free.app"
                  value={backendUrl}
                  onChange={(e) => setBackendUrl(e.target.value)}
                  required
                />
              </div>

              <div style={styles.modalActions}>
                <button type="button" className="btn btn-secondary" onClick={handleResetConfig}>
                  Reset to Default
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowConfig(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Connection
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  header: {
    background: 'rgba(10, 11, 16, 0.75)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border-color)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    padding: '16px 0'
  },
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    userSelect: 'none'
  },
  logoIcon: {
    fontSize: '1.8rem'
  },
  logoText: {
    fontFamily: 'var(--font-title)',
    fontSize: '1.45rem',
    fontWeight: '800',
    background: 'linear-gradient(90deg, #fff 0%, #a29bfe 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  navLink: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    padding: '8px 16px',
    fontWeight: '500',
    fontSize: '0.95rem',
    cursor: 'pointer'
  },
  activeLink: {
    background: 'rgba(108, 92, 231, 0.1)',
    border: '1px solid rgba(108, 92, 231, 0.2)',
    color: 'var(--primary)',
    padding: '8px 16px',
    fontWeight: '600',
    fontSize: '0.95rem',
    cursor: 'pointer'
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 12px',
    borderRadius: '20px',
    border: '1px solid transparent',
    fontSize: '0.75rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    userSelect: 'none'
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%'
  },
  statusText: {
    fontFamily: 'var(--font-title)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  userName: {
    fontWeight: '500',
    fontSize: '0.9rem',
    color: 'var(--text-main)'
  },
  adminTag: {
    background: 'rgba(232, 67, 147, 0.12)',
    color: 'var(--secondary)',
    border: '1px solid rgba(232, 67, 147, 0.25)',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  btnSmall: {
    padding: '6px 12px',
    fontSize: '0.8rem'
  },
  // Modal Styles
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
    maxWidth: '520px',
    padding: '32px',
    animation: 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
  },
  modalTitle: {
    marginBottom: '12px',
    fontSize: '1.4rem'
  },
  modalDesc: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    marginBottom: '24px',
    lineHeight: '1.5'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  modalActions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '12px'
  }
};
