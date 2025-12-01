import React, { useState } from 'react'
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link as MuiLink,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  InputAdornment
} from '@mui/material'
import { LockReset, Email, Key, Visibility, VisibilityOff } from '@mui/icons-material'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const { forgotPassword, resetPassword } = useAuth()
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    password: '',
    confirm_password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const steps = ['Enter Email', 'Verify OTP', 'Reset Password']
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword)
  }

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword)
  }

  const handleSendOTP = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    if (!formData.email) {
      setError('Please enter your email address')
      setLoading(false)
      return
    }

    if (!formData.email.endsWith('.nc@cambridge.edu.in')) {
      setError('Email must end with .nc@cambridge.edu.in')
      setLoading(false)
      return
    }

    const result = await forgotPassword(formData.email)
    
    if (result.success) {
      setSuccess('Password reset OTP sent to your email!')
      setActiveStep(1)
    } else {
      setError(result.error)
    }
    
    setLoading(false)
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    if (formData.otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP')
      setLoading(false)
      return
    }

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    const result = await resetPassword(formData.email, formData.otp, formData.password)
    
    if (result.success) {
      setSuccess('Password reset successful! You can now log in with your new password.')
      setActiveStep(2)
      setTimeout(() => {
        navigate('/login')
      }, 3000)
    } else {
      setError(result.error)
    }
    
    setLoading(false)
  }

  const handleResendOTP = async () => {
    setLoading(true)
    const result = await forgotPassword(formData.email)
    if (!result.success) {
      setError(result.error)
    } else {
      setSuccess('OTP resent successfully!')
    }
    setLoading(false)
  }

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={6}
          sx={{
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%'
          }}
        >
          <LockReset sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
          
          <Typography component="h1" variant="h4" gutterBottom>
            Reset Password
          </Typography>

          <Stepper activeStep={activeStep} sx={{ width: '100%', mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ width: '100%', mb: 2 }}>
              {success}
            </Alert>
          )}

          {/* Step 1: Enter Email */}
          {activeStep === 0 && (
            <Box component="form" onSubmit={handleSendOTP} sx={{ width: '100%', textAlign: 'center' }}>
              <Email sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              
              <Typography variant="h6" gutterBottom>
                Enter Your Email
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Enter your college email address and we'll send you an OTP to reset your password.
              </Typography>

              <TextField
                required
                fullWidth
                id="email"
                label="College Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="yourname.nc@cambridge.edu.in"
                sx={{ mb: 3 }}
              />
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mb: 2, py: 1.5 }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Sending OTP...
                  </>
                ) : (
                  'Send Reset OTP'
                )}
              </Button>
              
              <Box textAlign="center" sx={{ mt: 2 }}>
                <MuiLink component={Link} to="/login" variant="body2">
                  Remember your password? Sign In
                </MuiLink>
              </Box>
            </Box>
          )}

          {/* Step 2: Verify OTP and Reset Password */}
          {activeStep === 1 && (
            <Box component="form" onSubmit={handleResetPassword} sx={{ width: '100%', textAlign: 'center' }}>
              <Key sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              
              <Typography variant="h6" gutterBottom>
                Reset Your Password
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Enter the OTP sent to {formData.email} and your new password.
              </Typography>

              <TextField
                required
                fullWidth
                id="otp"
                label="Enter OTP"
                name="otp"
                value={formData.otp}
                onChange={handleChange}
                placeholder="123456"
                inputProps={{ maxLength: 6, style: { textAlign: 'center', fontSize: '1.2rem' } }}
                sx={{ mb: 2 }}
              />              <TextField
                required
                fullWidth
                name="password"
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={formData.password}
                onChange={handleChange}
                helperText="Minimum 6 characters"
                sx={{ mb: 2 }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />              <TextField
                required
                fullWidth
                name="confirm_password"
                label="Confirm New Password"
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                sx={{ mb: 3 }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle confirm password visibility"
                        onClick={handleClickShowConfirmPassword}
                        edge="end"
                        size="small"
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mb: 2, py: 1.5 }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Resetting Password...
                  </>
                ) : (
                  'Reset Password'
                )}
              </Button>
              
              <Button
                onClick={handleResendOTP}
                variant="text"
                disabled={loading}
                sx={{ mb: 1 }}
              >
                Resend OTP
              </Button>
              
              <Box textAlign="center" sx={{ mt: 2 }}>
                <MuiLink component={Link} to="/login" variant="body2">
                  Back to Sign In
                </MuiLink>
              </Box>
            </Box>
          )}

          {/* Step 3: Success */}
          {activeStep === 2 && (
            <Box sx={{ textAlign: 'center', width: '100%' }}>
              <Key sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              
              <Typography variant="h5" gutterBottom>
                Password Reset Complete!
              </Typography>
              
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Your password has been reset successfully. You can now log in with your new password.
              </Typography>
              
              <Button
                variant="contained"
                component={Link}
                to="/login"
                sx={{ px: 4 }}
              >
                Go to Login
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    </Container>
  )
}

export default ForgotPassword
