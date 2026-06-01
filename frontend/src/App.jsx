import React, { useState, useEffect } from 'react';
import api from './api';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import LoginRegister from './pages/LoginRegister';
import EventDetails from './pages/EventDetails';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState('home'); // home, auth, details, dashboard, admin
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [appReady, setAppReady] = useState(false);

  // Custom Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  // Trigger custom toast notification
  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
  };

  // Auto-dismiss toast
  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast({ visible: false, message: '', type: 'info' });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  // Authenticate session token on launch
  const checkSession = async () => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const data = await api.auth.getMe();
        setUser(data.user);
      } catch (err) {
        console.warn('⚡ Session validation failed, logging out...');
        localStorage.removeItem('auth_token');
        setUser(null);
      }
    }
    setAppReady(true);
  };

  useEffect(() => {
    checkSession();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    setActivePage('home');
    showToast('Logged out of system.', 'info');
  };

  if (!appReady) {
    return (
      <div style={styles.appLoader}>
        <div style={styles.spinner} />
        <h3 style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Synchronizing Platform...</h3>
      </div>
    );
  }

  return (
    <div style={styles.appContainer}>
      {/* Visual Glowing Neon background blobs */}
      <div className="bg-blobs">
        <div className="blob-1" />
        <div className="blob-2" />
      </div>

      {/* Glass header navigation */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        activePage={activePage}
        setActivePage={setActivePage}
        showToast={showToast}
      />

      {/* Main Pages viewport */}
      <main className="container" style={styles.mainContent}>
        {activePage === 'home' && (
          <Home
            onViewDetails={(id) => {
              setSelectedEventId(id);
              setActivePage('details');
            }}
            showToast={showToast}
          />
        )}

        {activePage === 'auth' && (
          <LoginRegister
            onLoginSuccess={(userData) => setUser(userData)}
            showToast={showToast}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'details' && (
          <EventDetails
            eventId={selectedEventId}
            user={user}
            setActivePage={setActivePage}
            showToast={showToast}
            onBookingSuccess={() => setActivePage('dashboard')}
          />
        )}

        {activePage === 'dashboard' && (
          <Dashboard
            user={user}
            showToast={showToast}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'admin' && (
          <AdminPanel
            showToast={showToast}
            setActivePage={setActivePage}
          />
        )}
      </main>

      {/* Dynamic Visual Toast Notification Alert */}
      {toast.visible && (
        <div className={`toast toast-${toast.type}`}>
          <span>
            {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'}
          </span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

const styles = {
  appContainer: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column'
  },
  mainContent: {
    flex: 1
  },
  appLoader: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a0b10'
  },
  spinner: {
    width: '45px',
    height: '45px',
    border: '4px solid rgba(255, 255, 255, 0.05)',
    borderTop: '4px solid var(--primary)',
    borderRadius: '50%',
    animation: 'fadeIn 1s linear infinite'
  }
};
