import api from './api';

export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  staffLogin: async (collegeEmail, password) => {
    const response = await api.post('/auth/login/staff', { collegeEmail, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  sendLoginOTP: async (collegeEmail) => {
    const response = await api.post('/auth/login/send-otp', { collegeEmail });
    return response.data;
  },

  verifyOTPAndLogin: async (collegeEmail, otpCode) => {
    const response = await api.post('/auth/login/verify-otp', { collegeEmail, otpCode });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  resendOTP: async (collegeEmail, purpose) => {
    const response = await api.post('/auth/resend-otp', { collegeEmail, purpose });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data.user;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Ignore backend errors during logout - just clear local data
      console.warn('Logout API call failed, clearing local data anyway');
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

export const nocService = {
  createNOCRequest: async (nocData) => {
    const response = await api.post('/noc', nocData);
    return response.data;
  },

  getNOCRequests: async (params) => {
    const response = await api.get('/noc', { params });
    return response.data;
  },

  getNOCRequestById: async (id) => {
    const response = await api.get(`/noc/${id}`);
    return response.data;
  },

  processNOCApproval: async (id, status, remarks) => {
    const response = await api.post(`/noc/${id}/approve`, { status, remarks });
    return response.data;
  },

  getNOCStatistics: async () => {
    const response = await api.get('/noc/statistics');
    return response.data;
  }
};

export const userService = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data.user;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/users/profile', userData);
    return response.data;
  }
};

export const timetableService = {
  // Get timetable entries (public)
  getTimetable: async (filters = {}) => {
    const response = await api.get('/timetable', { params: filters });
    return response.data;
  },

  // Get all subjects (staff only)
  getSubjects: async (filters = {}) => {
    const response = await api.get('/timetable/subjects', { params: filters });
    return response.data;
  },

  // Create a new subject (staff only)
  createSubject: async (subjectData) => {
    const response = await api.post('/timetable/subjects', subjectData);
    return response.data;
  },

  // Create a new timetable entry (staff only)
  createTimetableEntry: async (entryData) => {
    const response = await api.post('/timetable/entries', entryData);
    return response.data;
  },

  // Update a timetable entry (staff only)
  updateTimetableEntry: async (id, entryData) => {
    const response = await api.put(`/timetable/entries/${id}`, entryData);
    return response.data;
  },

  // Delete a timetable entry (staff only)
  deleteTimetableEntry: async (id) => {
    const response = await api.delete(`/timetable/entries/${id}`);
    return response.data;
  },

  // Bulk create timetable entries (staff only)
  bulkCreateTimetable: async (entries) => {
    const response = await api.post('/timetable/bulk', { entries });
    return response.data;
  }
};

export const academicsService = {
  // Get all academic events
  getEvents: async (filters = {}) => {
    const response = await api.get('/academics/events', { params: filters });
    return response.data;
  },

  // Get upcoming events (next 7 days)
  getUpcomingEvents: async () => {
    const response = await api.get('/academics/events/upcoming');
    return response.data;
  },

  // Get single event by ID
  getEventById: async (id) => {
    const response = await api.get(`/academics/events/${id}`);
    return response.data;
  },

  // Create new event (staff only)
  createEvent: async (eventData) => {
    const response = await api.post('/academics/events', eventData);
    return response.data;
  },

  // Update event (staff only)
  updateEvent: async (id, eventData) => {
    const response = await api.put(`/academics/events/${id}`, eventData);
    return response.data;
  },

  // Delete event (staff only)
  deleteEvent: async (id) => {
    const response = await api.delete(`/academics/events/${id}`);
    return response.data;
  }
};
