import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CircularProgress,
  Alert
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'
import { toast } from 'react-toastify'
import api from '../../services/api'

const DocumentReturnNOC = () => {  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    request_type: 'document_return',
    purpose: '',
    urgency: 'normal',
    required_by_date: null,
    additional_notes: '',
    return_reason: ''
  })

  const urgencyLevels = [
    { value: 'low', label: 'Low' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' }
  ]
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleDateChange = (newDate) => {
    setFormData(prev => ({
      ...prev,
      required_by_date: newDate
    }))
  }
  const validateForm = () => {
    if (!formData.purpose.trim()) {
      toast.error('Please list the documents you need returned')
      return false
    }
    if (!formData.required_by_date) {
      toast.error('Please select when you need the NOC by')
      return false
    }
    if (!formData.return_reason.trim()) {
      toast.error('Please explain why you need these documents')
      return false
    }
    return true
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      // Format the date for API submission
      const formattedData = {
        ...formData,
        required_by_date: formData.required_by_date ? dayjs(formData.required_by_date).format('YYYY-MM-DD') : null
      }
      
      await api.post('/api/noc/requests/', formattedData)
      toast.success('Document Return NOC request submitted successfully!')
      navigate('/student/dashboard')
    } catch (error) {
      console.error('Submit error:', error)
      toast.error(error.response?.data?.detail || error.response?.data?.error || 'Failed to submit NOC request')
    } finally {
      setLoading(false)
    }
  }
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom align="center" color="primary">
            Document Return NOC Request
          </Typography>
          
          <Alert severity="info" sx={{ mb: 3 }}>
            This form is for requesting the return of previously submitted documents
          </Alert>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Card variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    1. Basic Information
                  </Typography>
                  
                  <Grid container spacing={2}>                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        required
                        multiline
                        rows={3}
                        name="purpose"
                        label="List of Documents to be Returned *"
                        value={formData.purpose}
                        onChange={handleInputChange}
                        placeholder="Please list all the documents you need returned (e.g., Original Diploma Certificate, Mark Sheets, Transfer Certificate, etc.)"
                        helperText="Specify which documents you need returned"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Urgency Level</InputLabel>
                        <Select
                          name="urgency"
                          value={formData.urgency}
                          onChange={handleInputChange}
                          label="Urgency Level"
                        >
                          {urgencyLevels.map((level) => (
                            <MenuItem key={level.value} value={level.value}>
                              {level.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>                    <Grid item xs={12} sm={6}>
                      <DatePicker
                        label="Required By Date *"
                        value={formData.required_by_date}
                        onChange={handleDateChange}
                        minDate={dayjs()}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            required: true,
                            helperText: "When do you need the documents?"
                          }
                        }}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Document Return Specific Fields */}
            <Grid item xs={12}>
              <Card variant="outlined" sx={{ mb: 2, bgcolor: 'action.hover' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    2. Document Return Details
                  </Typography>
                    <TextField
                    fullWidth
                    required
                    multiline
                    rows={3}
                    name="return_reason"
                    label="Why do you need these documents? *"
                    value={formData.return_reason}
                    onChange={handleInputChange}
                    placeholder="Please explain why you need these documents returned (e.g., for higher studies admission, job application, personal use, etc.)"
                    helperText="Explain the reason/purpose for needing the documents back"
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Additional Notes */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    3. Additional Information (Optional)
                  </Typography>
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    name="additional_notes"
                    label="Additional Notes"
                    value={formData.additional_notes}
                    onChange={handleInputChange}
                    placeholder="Any additional information that might be helpful..."
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Submit Buttons */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/student/noc-selection')}
                  disabled={loading}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                  {loading ? 'Submitting...' : 'Submit Document Return NOC Request'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>

        {/* Information Box */}
        <Box sx={{ mt: 4, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
          <Typography variant="body2" color="info.dark">
            <strong>Note:</strong> Your NOC request will be reviewed by multiple departments including 
            Exam Cell, Library, Accounts, and your HOD. You will be notified of the approval status 
            via email and can track progress in your dashboard.
          </Typography>        </Box>
      </Paper>
    </Box>
    </LocalizationProvider>
  )
}

export default DocumentReturnNOC
