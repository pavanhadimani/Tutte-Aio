import React, { createContext, useContext, useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import api from '../services/api'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Token ${token}`
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [token])

  const fetchUser = async () => {
    try {
      const response = await api.get('/api/auth/profile/')
      setUser(response.data)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      logout()
    } finally {
      setLoading(false)
    }
  }

  const login = async (credentials) => {
    try {
      const response = await api.post('/api/auth/login/', credentials)
      const { token: newToken, user_type, ...userData } = response.data
      
      setToken(newToken)
      localStorage.setItem('token', newToken)
      api.defaults.headers.common['Authorization'] = `Token ${newToken}`
      
      setUser({ user_type, ...userData })
      toast.success('Login successful!')
      
      return { success: true, user_type }
    } catch (error) {
      console.error('Login error:', error.response?.data)
      
      // Handle validation errors from Django REST framework
      if (error.response?.data && typeof error.response.data === 'object') {
        const errors = error.response.data
        
        // If there are field-specific errors, collect them
        const errorMessages = []
        for (const [field, messages] of Object.entries(errors)) {
          if (Array.isArray(messages)) {
            errorMessages.push(...messages)
          } else if (typeof messages === 'string') {
            errorMessages.push(messages)
          }
        }
        
        const message = errorMessages.length > 0 ? errorMessages.join(', ') : 'Login failed'
        toast.error(message)
        return { success: false, error: message }
      }
      
      const message = error.response?.data?.detail || 'Login failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const register = async (userData) => {
    try {
      await api.post('/api/auth/register/', userData)
      toast.success('Registration successful! Please verify your email.')
      return { success: true }
    } catch (error) {
      console.error('Registration error:', error.response?.data)
      
      // Handle validation errors from Django REST framework
      if (error.response?.data && typeof error.response.data === 'object') {
        const errors = error.response.data
        
        // If there are field-specific errors, collect them
        const errorMessages = []
        for (const [field, messages] of Object.entries(errors)) {
          if (Array.isArray(messages)) {
            errorMessages.push(...messages)
          } else if (typeof messages === 'string') {
            errorMessages.push(messages)
          }
        }
        
        const message = errorMessages.length > 0 ? errorMessages.join(', ') : 'Registration failed'
        toast.error(message)
        return { success: false, error: message }
      }
      
      const message = error.response?.data?.detail || 'Registration failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const generateOTP = async (email) => {
    try {
      await api.post('/api/auth/generate-otp/', { email })
      toast.success('OTP sent to your email!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to send OTP'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const verifyOTP = async (email, otp) => {
    try {
      await api.post('/api/auth/verify-otp/', { email, otp })
      toast.success('Email verified successfully!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'OTP verification failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  // Pre-registration email verification functions
  const verifyEmailForRegistration = async (email) => {
    try {
      const response = await api.post('/api/auth/verify-email/', { email })
      
      // Check if email is already registered
      if (response.data.already_registered) {
        toast.error(response.data.message)
        return { success: false, error: response.data.message, already_registered: true }
      }
      
      toast.success('Verification code sent to your email!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to send verification code'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const verifyEmailOTP = async (email, otp) => {
    try {
      const response = await api.post('/api/auth/verify-email-otp/', { email, otp })
      toast.success('Email verified successfully!')
      return { success: true, data: response.data }
    } catch (error) {
      const message = error.response?.data?.error || 'Email verification failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  // Forgot password functions
  const forgotPassword = async (email) => {
    try {
      await api.post('/api/auth/forgot-password/', { email })
      toast.success('Password reset OTP sent to your email!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to send password reset OTP'
      toast.error(message)
      return { success: false, error: message }
    }
  }
  const resetPassword = async (email, otp, password) => {
    try {
      await api.post('/api/auth/reset-password/', { 
        email, 
        otp, 
        new_password: password,
        confirm_password: password 
      })
      toast.success('Password reset successfully!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.error || 'Password reset failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    delete api.defaults.headers.common['Authorization']
    toast.info('Logged out successfully')
  }

  const value = {
    user,
    token,
    loading,
    login,
    register,
    generateOTP,
    verifyOTP,
    verifyEmailForRegistration,
    verifyEmailOTP,
    forgotPassword,
    resetPassword,
    logout,
    isAuthenticated: !!token && !!user,
    isStudent: user?.user_type === 'student',
    isDepartment: user?.user_type === 'department',
    isAdmin: user?.user_type === 'admin',
    isHOD: user?.user_type === 'hod',
    hodBranch: user?.branch_code || null
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}