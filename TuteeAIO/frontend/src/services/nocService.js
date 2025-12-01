import api from './api'

export const nocService = {
  // Get all NOC requests for current user
  getNOCRequests: async () => {
    const response = await api.get('/api/noc/requests/')
    return response.data
  },

  // Get specific NOC request
  getNOCRequest: async (id) => {
    const response = await api.get(`/api/noc/requests/${id}/`)
    return response.data
  },

  // Create new NOC request
  createNOCRequest: async (data) => {
    const formData = new FormData()
    formData.append('purpose', data.purpose)
    if (data.extra_documents) {
      formData.append('extra_documents', data.extra_documents)
    }
    if (data.document_upload) {
      formData.append('document_upload', data.document_upload)
    }

    const response = await api.post('/api/noc/requests/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Approve NOC request (departments only)
  approveNOCRequest: async (id, comments = '') => {
    const response = await api.post(`/api/noc/requests/${id}/approve/`, {
      comments
    })
    return response.data
  },

  // Reject NOC request (departments only)
  rejectNOCRequest: async (id, comments) => {
    const response = await api.post(`/api/noc/requests/${id}/reject/`, {
      comments
    })
    return response.data
  },

  // Get student dashboard data
  getStudentDashboard: async () => {
    const response = await api.get('/api/dashboard/student/')
    return response.data
  },
  // Get department dashboard data
  getDepartmentDashboard: async () => {
    const response = await api.get('/api/dashboard/department/')
    return response.data
  },

  // Get HOD dashboard data
  getHODDashboard: async () => {
    const response = await api.get('/api/dashboard/hod/')
    return response.data
  },  // Submit approval/rejection
  submitApproval: async (id, data) => {
    const endpoint = data.status === 'approved' ? 'approve' : 'reject'
    const response = await api.post(`/api/noc/requests/${id}/${endpoint}/`, {
      comments: data.comments
    })
    return response.data
  },

  // Get all departments
  getDepartments: async () => {
    const response = await api.get('/api/noc/departments/')
    return response.data
  }
}

export default nocService
