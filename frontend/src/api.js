// Backend API Client Utility

// Dynamically check for a configured ngrok URL, or fall back to localhost
const getBaseUrl = () => {
  const customUrl = localStorage.getItem('custom_backend_url');
  if (customUrl) return customUrl;
  
  // Build-time environment variable fallback for production hosting
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (envUrl) return envUrl;
  
  return 'http://localhost:5000';
};

const request = async (endpoint, options = {}) => {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${endpoint}`;

  // Read auth token from localStorage
  const token = localStorage.getItem('auth_token');

  const headers = {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed.');
    }

    return data;
  } catch (error) {
    console.error(`🚨 API Request Error [${endpoint}]:`, error.message);
    throw error;
  }
};

const api = {
  setCustomBackendUrl: (url) => {
    if (url) {
      localStorage.setItem('custom_backend_url', url.trim());
    } else {
      localStorage.removeItem('custom_backend_url');
    }
  },
  getBackendUrl: () => getBaseUrl(),

  // Auth Operations
  auth: {
    register: (name, email, password, role) => 
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role })
      }),
      
    login: (email, password) => 
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      }),
      
    getMe: () => request('/api/auth/me')
  },

  // Events Operations
  events: {
    list: (category = '', search = '') => {
      let query = [];
      if (category) query.push(`category=${encodeURIComponent(category)}`);
      if (search) query.push(`search=${encodeURIComponent(search)}`);
      const queryString = query.length > 0 ? `?${query.join('&')}` : '';
      return request(`/api/events${queryString}`);
    },
    
    get: (id) => request(`/api/events/${id}`),
    
    create: (eventData) => 
      request('/api/events', {
        method: 'POST',
        body: JSON.stringify(eventData)
      }),
      
    update: (id, eventData) => 
      request(`/api/events/${id}`, {
        method: 'PUT',
        body: JSON.stringify(eventData)
      }),
      
    delete: (id) => 
      request(`/api/events/${id}`, {
        method: 'DELETE'
      })
  },

  // Bookings Operations
  bookings: {
    create: (eventId, ticketsCount, ticketType = 'General') => 
      request('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({ event_id: eventId, tickets_count: ticketsCount, ticket_type: ticketType })
      }),
      
    listUser: () => request('/api/bookings/user'),
    
    cancel: (id) => 
      request(`/api/bookings/${id}`, {
        method: 'DELETE'
      }),
      
    getAdminStats: () => request('/api/bookings/admin/stats')
  }
};

export default api;
