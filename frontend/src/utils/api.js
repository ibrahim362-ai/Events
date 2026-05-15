const API_BASE_URL = 'http://localhost:5000/api';

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
};

export const authAPI = {
  signup: (userData) => 
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  signin: (credentials) =>
    apiRequest('/auth/signin', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  verifyOTP: (email, otp) =>
    apiRequest('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  resendOTP: (email) =>
    apiRequest('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  getProfile: (username) =>
    apiRequest(`/auth/profile/${username}`),
};

export const orderAPI = {
  createOrder: (items) =>
    apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),

  getUserOrders: () =>
    apiRequest('/orders/my-orders'),

  getOrderById: (id) =>
    apiRequest(`/orders/${id}`),
};
