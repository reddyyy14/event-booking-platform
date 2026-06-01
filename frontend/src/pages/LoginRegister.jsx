import React, { useState } from 'react';
import api from '../api';

export default function LoginRegister({ onLoginSuccess, showToast, setActivePage }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdminRole, setIsAdminRole] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login flow
        const data = await api.auth.login(email, password);
        localStorage.setItem('auth_token', data.token);
        showToast('Successfully logged in!', 'success');
        onLoginSuccess(data.user);
        setActivePage('home');
      } else {
        // Register flow
        const role = isAdminRole ? 'admin' : 'user';
        const data = await api.auth.register(name, email, password, role);
        localStorage.setItem('auth_token', data.token);
        showToast(`Registered successfully as ${role}!`, 'success');
        onLoginSuccess(data.user);
        setActivePage('home');
      }
    } catch (err) {
      showToast(err.message || 'Authentication failed. Please verify inputs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass-panel animated-fade" style={styles.card}>
        {/* Card Tabs */}
        <div style={styles.tabs}>
          <button
            style={{
              ...styles.tab,
              color: isLogin ? '#fff' : 'var(--text-muted)',
              borderBottom: isLogin ? '2px solid var(--primary)' : '2px solid transparent'
            }}
            onClick={() => {
              setIsLogin(true);
              setPassword('');
            }}
          >
            Sign In
          </button>
          <button
            style={{
              ...styles.tab,
              color: !isLogin ? '#fff' : 'var(--text-muted)',
              borderBottom: !isLogin ? '2px solid var(--primary)' : '2px solid transparent'
            }}
            onClick={() => {
              setIsLogin(false);
              setPassword('');
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Info Box */}
        <div style={styles.infoBanner}>
          <span style={{ fontSize: '1.1rem' }}>💡</span>
          <span>
            {isLogin 
              ? 'Enter your credentials to enter your dashboard.' 
              : 'Toggle the admin switch below if you want to test Organizer privileges.'}
          </span>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Sai Charan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="charan@platform.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Role Checkbox (Show during sign up only) */}
          {!isLogin && (
            <div style={styles.checkboxRow}>
              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  style={styles.checkbox}
                  checked={isAdminRole}
                  onChange={(e) => setIsAdminRole(e.target.checked)}
                />
                <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>
                  Register as Event Administrator/Organizer 👑
                </span>
              </label>
            </div>
          )}

          {/* Submit */}
          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Authenticating...' : isLogin ? 'Access Account' : 'Register Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '75vh',
    padding: '40px 0'
  },
  card: {
    width: '100%',
    maxWidth: '450px',
    padding: '32px'
  },
  tabs: {
    display: 'flex',
    marginBottom: '24px',
    borderBottom: '1px solid var(--border-color)'
  },
  tab: {
    flex: 1,
    background: 'none',
    border: 'none',
    padding: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.2s ease',
    fontFamily: 'var(--font-title)'
  },
  infoBanner: {
    background: 'rgba(108, 92, 231, 0.08)',
    border: '1px solid rgba(108, 92, 231, 0.2)',
    padding: '12px 16px',
    borderRadius: '10px',
    fontSize: '0.82rem',
    color: '#a29bfe',
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    marginBottom: '24px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    margin: '4px 0 12px 0'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.85rem',
    cursor: 'pointer'
  },
  checkbox: {
    accentColor: 'var(--primary)',
    cursor: 'pointer',
    width: '16px',
    height: '16px'
  },
  submitBtn: {
    width: '100%',
    marginTop: '8px'
  }
};
