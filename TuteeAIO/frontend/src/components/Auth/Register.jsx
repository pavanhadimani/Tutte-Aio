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
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  InputAdornment
} from '@mui/material'
import { PersonAdd, Email, VerifiedUser, Visibility, VisibilityOff } from '@mui/icons-material'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const Register = () => {
  const navigate = useNavigate()
  const { register, verifyEmailForRegistration, verifyEmailOTP } = useAuth()
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [emailVerified, setEmailVerified] = useState(false)
  const [emailVerificationLoading, setEmailVerificationLoading] = useState(false)
  const [showEmailVerification, setShowEmailVerification] = useState(false)
  const [emailOTP, setEmailOTP] = useState('')
    const [formData, setFormData] = useState({
    usn: '',
    college_email: '',
    first_name: '',
    last_name: '',
    password: '',
    confirm_password: '',
    department_code: '',
    current_year: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const departmentChoices = [
    { value: 'CS', label: 'Computer Science' },
    { value: 'CY', label: 'Cyber Security' },
    { value: 'EC', label: 'Electronics & Communication' },
    { value: 'ME', label: 'Mechanical Engineering' },
    { value: 'BS', label: 'Basic Sciences' }
  ]

  const yearChoices = [
    { value: 1, label: 'First Year' },
    { value: 2, label: 'Second Year' },
    { value: 3, label: 'Third Year' },
    { value: 4, label: 'Fourth Year' }  ]

  const steps = ['Student Details', 'Complete']
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
    
    // Reset email verification if email changes
    if (e.target.name === 'college_email') {
      setEmailVerified(false)
      setShowEmailVerification(false)
      setEmailOTP('')
    }
  }

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword)
  }

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword)
  }

  const handleVerifyEmail = async () => {
    if (!formData.college_email) {
      setError('Please enter your college email first')
      return
    }

    if (!formData.college_email.endsWith('.nc@cambridge.edu.in')) {
      setError('Email must end with .nc@cambridge.edu.in')
      return
    }    setEmailVerificationLoading(true)
    setError('')
    
    const result = await verifyEmailForRegistration(formData.college_email)
    
    if (result.success) {
      setShowEmailVerification(true)
      setSuccess('Verification code sent to your email!')
    } else if (result.already_registered) {
      setError(`${result.error} Redirecting to login page...`)
      // Redirect to login page after 2 seconds
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } else {
      setError(result.error)
    }
    
    setEmailVerificationLoading(false)
  }

  const handleVerifyEmailOTP = async () => {
    if (emailOTP.length !== 6) {
      setError('Please enter a valid 6-digit verification code')
      return
    }

    setEmailVerificationLoading(true)
    setError('')
    
    const result = await verifyEmailOTP(formData.college_email, emailOTP)
    
    if (result.success) {
      setEmailVerified(true)
      setShowEmailVerification(false)
      setSuccess('Email verified successfully! You can now proceed with registration.')
    } else {
      setError(result.error)
    }
    
    setEmailVerificationLoading(false)
  }
  const validateUSN = (usn) => {
    const pattern = /^(\d[A-Z]{2})(\d{2})([A-Z]{2})(\d{3})$/
    return pattern.test(usn)
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    // Check if email is verified
    if (!emailVerified) {
      setError('Please verify your email address before registering')
      setLoading(false)
      return
    }

    // Validation
    if (!validateUSN(formData.usn)) {
      setError('Invalid USN format. Example: 1AJ23CS175')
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

    // Register student (no OTP needed since email was pre-verified)
    const registerResult = await register(formData)
      if (registerResult.success) {
      setSuccess('Registration successful! You can now log in.')
      setActiveStep(1) // Go to success step
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } else {
      setError(registerResult.error)
    }
    
    setLoading(false)
  }
  return (    <Container component="main" maxWidth="sm" sx={{ px: { xs: 2, sm: 3 } }}>
      <Box
        sx={{
          marginTop: { xs: 2, sm: 4, md: 8 },
          marginBottom: { xs: 2, sm: 4 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          px: { xs: 1, sm: 0 }
        }}
      >        <Paper
          elevation={6}
          sx={{
            padding: { xs: 2, sm: 3, md: 4 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
            maxWidth: { xs: '100%', sm: 500 }
          }}
        >
          <PersonAdd sx={{ fontSize: { xs: 35, sm: 40 }, color: 'primary.main', mb: 2 }} />
          
          <Typography component="h1" variant="h4" gutterBottom sx={{ fontSize: { xs: '1.75rem', sm: '2.125rem' }, textAlign: 'center' }}>
            Student Registration
          </Typography>

          <Stepper activeStep={activeStep} sx={{ width: '100%', mb: 4 }} orientation={{ xs: 'vertical', sm: 'horizontal' }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel sx={{ '& .MuiStepLabel-label': { fontSize: { xs: '0.875rem', sm: '1rem' } } }}>
                  {label}
                </StepLabel>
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

          {/* Step 1: Registration Form */}
          {activeStep === 0 && (
            <Box component="form" onSubmit={handleRegister} sx={{ width: '100%' }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    id="usn"
                    label="USN"
                    name="usn"
                    value={formData.usn}
                    onChange={handleChange}
                    placeholder="e.g., 1AJ23CS175"
                    helperText="Format: [CollegeCode][JoinYear][DeptCode][RollNo]"
                  />
                </Grid>                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <TextField
                      required
                      fullWidth
                      id="college_email"
                      label="College Email"
                      name="college_email"
                      type="email"
                      value={formData.college_email}
                      onChange={handleChange}
                      placeholder="yourname.nc@cambridge.edu.in"
                      helperText="Email must end with .nc@cambridge.edu.in"
                      disabled={emailVerified}
                      sx={{ 
                        '& .MuiInputBase-root': {
                          backgroundColor: emailVerified ? '#e8f5e8' : 'inherit'
                        }
                      }}
                    />
                    <Button
                      variant={emailVerified ? "outlined" : "contained"}
                      color={emailVerified ? "success" : "primary"}
                      onClick={handleVerifyEmail}
                      disabled={emailVerificationLoading || emailVerified || !formData.college_email}
                      sx={{ 
                        minWidth: '120px',
                        height: '56px',
                        mt: 0
                      }}
                    >
                      {emailVerificationLoading ? (
                        <CircularProgress size={20} />
                      ) : emailVerified ? (
                        '✓ Verified'
                      ) : (
                        'Verify Email'
                      )}
                    </Button>
                  </Box>
                  
                  {/* Email Verification OTP Section */}
                  {showEmailVerification && !emailVerified && (
                    <Box sx={{ mt: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1, backgroundColor: '#f9f9f9' }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Enter the 6-digit verification code sent to {formData.college_email}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <TextField
                          size="small"
                          label="Verification Code"
                          value={emailOTP}
                          onChange={(e) => setEmailOTP(e.target.value)}
                          placeholder="123456"
                          inputProps={{ maxLength: 6, style: { textAlign: 'center' } }}
                          sx={{ flexGrow: 1 }}
                        />
                        <Button
                          variant="contained"
                          size="small"
                          onClick={handleVerifyEmailOTP}
                          disabled={emailVerificationLoading || emailOTP.length !== 6}
                        >
                          {emailVerificationLoading ? (
                            <CircularProgress size={16} />
                          ) : (
                            'Verify'
                          )}
                        </Button>
                        <Button
                          variant="text"
                          size="small"
                          onClick={handleVerifyEmail}
                          disabled={emailVerificationLoading}
                        >
                          Resend
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    id="first_name"
                    label="First Name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                  />
                </Grid>
                  <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    id="last_name"
                    label="Last Name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel id="department-label">Department</InputLabel>
                    <Select
                      labelId="department-label"
                      id="department_code"
                      name="department_code"
                      value={formData.department_code}
                      label="Department"
                      onChange={handleChange}
                    >
                      {departmentChoices.map((dept) => (
                        <MenuItem key={dept.value} value={dept.value}>
                          {dept.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel id="year-label">Current Year</InputLabel>
                    <Select
                      labelId="year-label"
                      id="current_year"
                      name="current_year"
                      value={formData.current_year}
                      label="Current Year"
                      onChange={handleChange}
                    >
                      {yearChoices.map((year) => (
                        <MenuItem key={year.value} value={year.value}>
                          {year.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                  <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    name="password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={formData.password}
                    onChange={handleChange}
                    helperText="Minimum 6 characters"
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
                  />
                </Grid>
                  <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    name="confirm_password"
                    label="Confirm Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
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
                </Grid>
              </Grid>
                <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2, py: 1.5 }}
                disabled={loading || !emailVerified}
              >
                {loading ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Registering...
                  </>                ) : !emailVerified ? (
                  'Verify Email First'
                ) : (
                  'Complete Registration'
                )}
              </Button>
              
              {!emailVerified && (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mb: 2 }}>
                  Please verify your email address to enable registration
                </Typography>
              )}
            </Box>
          )}          {/* Step 2: Success */}
          {activeStep === 1 && (
            <Box sx={{ textAlign: 'center', width: '100%' }}>
              <VerifiedUser sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              
              <Typography variant="h5" gutterBottom>
                Registration Complete!
              </Typography>
              
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Your email has been verified successfully. You can now log in to your account.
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

          {/* Login Link */}
          {activeStep === 0 && (
            <Box textAlign="center" sx={{ mt: 2 }}>
              <MuiLink component={Link} to="/login" variant="body2">
                Already have an account? Sign In
              </MuiLink>
            </Box>
          )}
        </Paper>
      </Box>
    </Container>
  )
}

export default Register
