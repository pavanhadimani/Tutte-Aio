import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert
} from '@mui/material'
import { toast } from 'react-toastify'
import api from '../../services/api'

const ExamHallTicketNOC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    request_type: 'exam_hall_ticket',
    purpose: 'Exam Hall Ticket Request',
    urgency: 'normal', // Keeping this in the state but not showing in the UI
    required_by_date: new Date().toISOString().slice(0, 16), // Setting current date and time as default
    additional_notes: '',
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const validateForm = () => {
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      await api.post('/api/noc/requests/', formData)
      toast.success('Exam Hall Ticket NOC request submitted successfully!')
      navigate('/student/dashboard')
    } catch (error) {
      console.error('Submit error:', error)
      toast.error(error.response?.data?.detail || error.response?.data?.error || 'Failed to submit NOC request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 4 }}>        <Typography variant="h4" gutterBottom align="center" color="primary">
          Exam Hall Ticket NOC Request
        </Typography>
        
        <Alert severity="info" sx={{ mb: 3 }}>
          This simplified form is for requesting NOC for exam hall tickets only
        </Alert>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Additional Notes */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Additional Information (Optional)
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
                  {loading ? 'Submitting...' : 'Submit Hall Ticket NOC Request'}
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
          </Typography>
        </Box>
      </Paper>
    </Box>
  )
}

export default ExamHallTicketNOC
