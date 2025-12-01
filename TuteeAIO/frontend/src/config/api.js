// Central API Configuration for TuteeAIO Frontend
// This file contains all API-related configuration that can be updated in one place

// Automatically detect the current network IP or use environment variables
const getApiBaseUrl = () => {
  // Check if we're in development or production
  const isDevelopment = import.meta.env.DEV;
  
  // Environment variable override (highest priority)
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // Get current host and determine API URL
  const currentHost = window.location.hostname;
  
  // If running on localhost, use localhost for API
  if (currentHost === 'localhost' || currentHost === '127.0.0.1') {
    return 'http://localhost:8000';
  }
  
  // If running on network IP, use the same IP for API
  return `http://${currentHost}:8000`;
};

// Main API Configuration
export const API_CONFIG = {
  // Base URL for all API calls
  BASE_URL: getApiBaseUrl(),
  
  // API endpoints
  ENDPOINTS: {    AUTH: {
      LOGIN: '/api/auth/login/',
      REGISTER: '/api/auth/register/',
      LOGOUT: '/api/auth/logout/',
      GENERATE_OTP: '/api/auth/generate-otp/',
      VERIFY_OTP: '/api/auth/verify-otp/',
      REFRESH_TOKEN: '/api/auth/refresh-token/',
      FORGOT_PASSWORD: '/api/auth/forgot-password/',
      RESET_PASSWORD: '/api/auth/reset-password/',
    },
    DASHBOARD: {
      STUDENT: '/api/dashboard/student/',
      FACULTY: '/api/dashboard/faculty/',
      HOD: '/api/dashboard/hod/',
    },
    NOC: {
      CREATE: '/api/noc/create/',
      LIST: '/api/noc/requests/',
      DETAIL: '/api/noc/requests/',
      UPDATE: '/api/noc/requests/',
      DELETE: '/api/noc/requests/',
    },
    ADMIN: {
      USERS: '/api/admin/users/',
      DEPARTMENTS: '/api/admin/departments/',
      SETTINGS: '/api/admin/settings/',
    }
  },
  
  // Request timeout in milliseconds
  TIMEOUT: 10000,
  
  // Default headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Development settings
  DEV_SETTINGS: {
    // Show detailed error messages in development
    SHOW_DETAILED_ERRORS: true,
    // Log API calls in development
    LOG_API_CALLS: true,
  }
};

// Convenience function to get full API URL
export const getApiUrl = (endpoint = '') => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Convenience function to get endpoint URL
export const getEndpointUrl = (category, endpoint) => {
  const categoryEndpoints = API_CONFIG.ENDPOINTS[category.toUpperCase()];
  if (!categoryEndpoints) {
    throw new Error(`Unknown API category: ${category}`);
  }
  
  const endpointPath = categoryEndpoints[endpoint.toUpperCase()];
  if (!endpointPath) {
    throw new Error(`Unknown endpoint: ${endpoint} in category: ${category}`);
  }
  
  return getApiUrl(endpointPath);
};

// Export the base URL for backward compatibility
export const API_BASE_URL = API_CONFIG.BASE_URL;

// Log current configuration in development
if (import.meta.env.DEV) {
  console.log('🔧 API Configuration Loaded:', {
    baseUrl: API_CONFIG.BASE_URL,
    environment: import.meta.env.MODE,
    host: window.location.hostname
  });
}
