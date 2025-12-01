import React, { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Alert,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import {
  Add,
  Assignment,
  CheckCircle,
  Cancel,
  Schedule,
  Visibility
} from '@mui/icons-material'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import nocService from '../../services/nocService'
import { toast } from 'react-toastify'

  const StudentDashboard = () => {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const data = await nocService.getStudentDashboard()
      setDashboardData(data)
    } catch (error) {
      setError('Failed to load dashboard data')
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle color="success" />
      case 'rejected':
        return <Cancel color="error" />
      case 'in_progress':
        return <Schedule color="warning" />
      default:
        return <Schedule color="info" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'success'
      case 'rejected':
        return 'error'
      case 'in_progress':
        return 'warning'
      default:
        return 'info'
    }
  }

  const getDepartmentStatusIcon = (status) => {
    if (!status) {
      return <Schedule sx={{ fontSize: 16, color: 'grey.400' }} />
    }
    
    switch (status) {
      case 'approved':
        return <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />
      case 'rejected':
        return <Cancel sx={{ fontSize: 16, color: 'error.main' }} />
      case 'pending':
        return <Schedule sx={{ fontSize: 16, color: 'info.main' }} />
      default:
        return <Schedule sx={{ fontSize: 16, color: 'info.main' }} />
    }
  }

  const handleViewRequest = (request) => {
    setSelectedRequest(request)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedRequest(null)
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  if (loading) {
    return (
      <Container>
        <LinearProgress />
        <Typography>Loading dashboard...</Typography>
      </Container>
    )
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error">{error}</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth={false} sx={{ px: { xs: 2, sm: 3, md: 4 }, py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome back, {dashboardData?.student_info?.name || user?.first_name}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          USN: {dashboardData?.student_info?.usn} | 
          Department: {dashboardData?.student_info?.department} | 
          Batch: {dashboardData?.student_info?.batch_year}
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Assignment sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.noc_requests?.length || 0}
              </Typography>
              <Typography color="text.secondary">
                Total Requests
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.noc_requests?.filter(req => req.status === 'approved').length || 0}
              </Typography>
              <Typography color="text.secondary">
                Approved
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Schedule sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.noc_requests?.filter(req => req.status === 'pending' || req.status === 'in_progress').length || 0}
              </Typography>
              <Typography color="text.secondary">
                Pending
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Cancel sx={{ fontSize: 40, color: 'error.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.noc_requests?.filter(req => req.status === 'rejected').length || 0}
              </Typography>
              <Typography color="text.secondary">
                Rejected
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* NOC Requests Table */}
      <Card sx={{ overflow: 'hidden' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Your NOC Requests
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              component={Link}
              to="/student/noc-selection"
            >
              Create New NOC
            </Button>
          </Box>

          {dashboardData?.noc_requests?.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Assignment sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No NOC requests yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Create your first NOC request to get started
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                component={Link}
                to="/student/noc-selection"
              >
                Create NOC Request
              </Button>
            </Box>
          ) : (
            <Box sx={{ width: '100%', overflow: 'auto' }}>
              <TableContainer component={Paper} sx={{ maxHeight: 600, overflow: 'auto' }}>
                <Table stickyHeader sx={{ minWidth: 800 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ minWidth: 100 }}>Request Date</TableCell>
                      <TableCell sx={{ minWidth: 200 }}>Purpose</TableCell>
                      <TableCell sx={{ minWidth: 100 }}>Status</TableCell>
                      <TableCell sx={{ minWidth: 200 }}>Department Approvals</TableCell>
                      <TableCell sx={{ minWidth: 100 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData?.noc_requests?.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                            {new Date(request.request_date).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontSize: '0.85rem', maxWidth: 200 }}>
                            {request.purpose}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            icon={getStatusIcon(request.status)}
                            label={request.status.replace('_', ' ').toUpperCase()}
                            color={getStatusColor(request.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ minWidth: 200 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              {/* Exam Cell approval */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {getDepartmentStatusIcon(
                                  request.approvals?.find(a => a.department.includes('Exam'))?.status || 'pending'
                                )}
                                <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                                  Exam Cell
                                </Typography>
                              </Box>
                              
                              {/* Library approval */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {getDepartmentStatusIcon(
                                  request.approvals?.find(a => a.department.includes('Library'))?.status || 'pending'
                                )}
                                <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                                  Library
                                </Typography>
                              </Box>
                              
                              {/* Accounts approval */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {getDepartmentStatusIcon(
                                  request.approvals?.find(a => a.department.includes('Account'))?.status || 'pending'
                                )}
                                <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                                  Accounts
                                </Typography>
                              </Box>
                              
                              {/* HOD approval */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {getDepartmentStatusIcon(
                                  request.approvals?.find(a => a.department.includes('HOD'))?.status || 'pending'
                                )}
                                <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                                  HOD
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Visibility />}
                            onClick={() => handleViewRequest(request)}
                            sx={{ fontSize: '0.75rem', py: 0.5 }}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        component={Link}
        to="/student/noc-selection"
      >
        <Add />
      </Fab>

      {/* NOC Request Details Modal */}
      <Dialog 
        open={dialogOpen} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {selectedRequest && getStatusIcon(selectedRequest.status)}
            <Typography variant="h6">
              NOC Request Details
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedRequest && (
            <Box sx={{ mt: 2 }}>
              {/* Large Status Icon and Text */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                {selectedRequest.status === 'approved' ? (
                  <>
                    <CheckCircle 
                      sx={{ 
                        fontSize: 120, 
                        color: 'success.main', 
                        mb: 2 
                      }} 
                    />
                    <Typography variant="h4" color="success.main" fontWeight="bold">
                      APPROVED
                    </Typography>
                  </>
                ) : selectedRequest.status === 'rejected' ? (
                  <>
                    <Cancel 
                      sx={{ 
                        fontSize: 120, 
                        color: 'error.main', 
                        mb: 2 
                      }} 
                    />
                    <Typography variant="h4" color="error.main" fontWeight="bold">
                      REJECTED
                    </Typography>
                  </>
                ) : (
                  <>
                    <Schedule 
                      sx={{ 
                        fontSize: 120, 
                        color: 'warning.main', 
                        mb: 2 
                      }} 
                    />
                    <Typography variant="h4" color="warning.main" fontWeight="bold">
                      {selectedRequest.status === 'in_progress' ? 'IN PROGRESS' : 'PENDING'}
                    </Typography>
                  </>
                )}
              </Box>

              {/* Request Information */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
                    Request Information
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Request Type
                        </Typography>
                        <Typography variant="h6" fontWeight="medium">
                          {selectedRequest.request_type?.replace('_', ' ').toUpperCase() || 'N/A'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Request Date
                        </Typography>
                        <Typography variant="h6" fontWeight="medium">
                          {formatDateTime(selectedRequest.request_date)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Purpose
                        </Typography>
                        <Typography variant="h6" fontWeight="medium" sx={{ wordBreak: 'break-word' }}>
                          {selectedRequest.purpose}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default StudentDashboard
