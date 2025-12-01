import React, { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material'
import {
  Assignment,
  CheckCircle,
  Cancel,
  Schedule,
  Visibility,
  ThumbUp,
  ThumbDown,
  Person,
  Business,
  Email,
  Phone,
  CalendarToday,
  School
} from '@mui/icons-material'
import { useAuth } from '../../context/AuthContext'
import nocService from '../../services/nocService'
import { toast } from 'react-toastify'

const HODDashboard = () => {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false)
  const [approvalData, setApprovalData] = useState({
    action: '',
    comments: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [filterYear, setFilterYear] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  const departmentNames = {
    'CS': 'Computer Science',
    'CY': 'Cyber Security',
    'EC': 'Electronics & Communication',
    'ME': 'Mechanical Engineering',
    'BS': 'Basic Sciences'
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const data = await nocService.getHODDashboard()
      setDashboardData(data)
    } catch (error) {
      setError('Failed to load dashboard data')
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleViewRequest = (request) => {
    setSelectedRequest(request)
    setViewDialogOpen(true)
  }

  const handleApprovalAction = (request, action) => {
    setSelectedRequest(request)
    setApprovalData({ action, comments: '' })
    setApprovalDialogOpen(true)
  }

  const submitApproval = async () => {
    try {
      setSubmitting(true)
      await nocService.submitApproval(selectedRequest.id, {
        status: approvalData.action,
        comments: approvalData.comments
      })
      
      toast.success(`NOC request ${approvalData.action} successfully`)
      setApprovalDialogOpen(false)
      setApprovalData({ action: '', comments: '' })
      fetchDashboardData() // Refresh data
    } catch (error) {
      toast.error('Failed to submit approval')
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle color="success" />
      case 'rejected':
        return <Cancel color="error" />
      case 'pending':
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
      case 'pending':
        return 'warning'
      default:
        return 'info'
    }
  }

  const getDepartmentStatusIcon = (status) => {
    // Handle undefined or null status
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

  const getPriorityColor = (urgency) => {
    switch (urgency) {
      case 'high':
        return 'error'
      case 'medium':
        return 'warning'
      case 'low':
        return 'success'
      default:
        return 'default'
    }
  }

  const getFilteredRequests = () => {
    if (!dashboardData?.noc_requests) return []
    
    return dashboardData.noc_requests.filter(request => {
      const yearMatch = filterYear === 'all' || request.student_year == filterYear
      const statusMatch = filterStatus === 'all' || request.approval_status === filterStatus
      return yearMatch && statusMatch
    })
  }

  if (!user || user.user_type !== 'hod') {
    return (
      <Container>
        <Alert severity="error">
          Access denied. This dashboard is only accessible to HODs.
        </Alert>
      </Container>
    )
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

  const branchName = departmentNames[user.branch_code] || user.branch_code
  const filteredRequests = getFilteredRequests()
  return (
    <Container maxWidth={false} sx={{ px: { xs: 2, sm: 3, md: 4 }, py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          HOD Dashboard - {branchName}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome, {user?.first_name}! Manage NOC requests for your department.
        </Typography>
        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip 
            label={`${branchName} Department`}
            color="primary"
            icon={<School />}
          />
          {user.branch_code === 'BS' && (
            <Chip 
              label="All First Year Students"
              color="secondary"
              variant="outlined"
            />
          )}
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Assignment sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.total_requests || 0}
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
              <Schedule sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.pending_requests || 0}
              </Typography>
              <Typography color="text.secondary">
                Pending Review
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.approved_requests || 0}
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
              <Cancel sx={{ fontSize: 40, color: 'error.main', mb: 1 }} />
              <Typography variant="h4" component="div">
                {dashboardData?.rejected_requests || 0}
              </Typography>
              <Typography color="text.secondary">
                Rejected
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Filter Requests
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Filter by Year</InputLabel>
                <Select
                  value={filterYear}
                  label="Filter by Year"
                  onChange={(e) => setFilterYear(e.target.value)}
                >
                  <MenuItem value="all">All Years</MenuItem>
                  <MenuItem value="1">First Year</MenuItem>
                  <MenuItem value="2">Second Year</MenuItem>
                  <MenuItem value="3">Third Year</MenuItem>
                  <MenuItem value="4">Fourth Year</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Filter by Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Filter by Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* NOC Requests Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            NOC Requests for Review ({filteredRequests.length})
          </Typography>

          {filteredRequests.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Assignment sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No requests found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {filterYear !== 'all' || filterStatus !== 'all' 
                  ? 'Try adjusting your filters'
                  : 'All NOC requests have been processed'
                }
              </Typography>
            </Box>
          ) : (            <TableContainer sx={{ maxHeight: 600, overflow: 'auto' }}>
              <Table stickyHeader sx={{ minWidth: 1000 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ minWidth: 150 }}>Student</TableCell>
                    <TableCell sx={{ minWidth: 120 }}>USN</TableCell>
                    <TableCell sx={{ minWidth: 150 }}>Request Type</TableCell>
                    <TableCell sx={{ minWidth: 120 }}>Request Date</TableCell>
                    <TableCell sx={{ minWidth: 200 }}>Department Approvals</TableCell>
                    <TableCell sx={{ minWidth: 100 }}>Status</TableCell>
                    <TableCell sx={{ minWidth: 120 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <Typography variant="body2">
                          {request.student_name}
                        </Typography>
                      </TableCell>
                      <TableCell>{request.student_usn}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                          {request.request_type?.replace('_', ' ')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {new Date(request.request_date).toLocaleDateString()}
                      </TableCell><TableCell>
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
                        <Chip
                          icon={getStatusIcon(request.approval_status)}
                          label={request.approval_status?.toUpperCase()}
                          color={getStatusColor(request.approval_status)}
                          size="small"
                        />
                      </TableCell>                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 120 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Visibility />}
                            onClick={() => handleViewRequest(request)}
                            sx={{ fontSize: '0.75rem', py: 0.5 }}
                          >
                            View
                          </Button>
                          {request.approval_status === 'pending' && (
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                startIcon={<ThumbUp />}
                                onClick={() => handleApprovalAction(request, 'approved')}
                                sx={{ fontSize: '0.7rem', py: 0.25, px: 1, flex: 1 }}
                              >
                                Approve
                              </Button>
                              <Button
                                size="small"
                                variant="contained"
                                color="error"
                                startIcon={<ThumbDown />}
                                onClick={() => handleApprovalAction(request, 'rejected')}
                                sx={{ fontSize: '0.7rem', py: 0.25, px: 1, flex: 1 }}
                              >
                                Reject
                              </Button>
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* View Request Dialog */}
      <Dialog 
        open={viewDialogOpen} 
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          NOC Request Details
        </DialogTitle>
        <DialogContent>
          {selectedRequest && (
            <Box sx={{ pt: 2 }}>
              {/* Student Information */}
              <Typography variant="h6" gutterBottom>
                Student Information
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Person sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2">
                      <strong>Name:</strong> {selectedRequest.student_name}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ ml: 4 }}>
                    <strong>USN:</strong> {selectedRequest.student_usn}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    <strong>Department:</strong> {departmentNames[selectedRequest.student_department] || selectedRequest.student_department}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Year:</strong> {selectedRequest.student_year}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Request Information */}
              <Typography variant="h6" gutterBottom>
                Request Information
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Type:</strong> {selectedRequest.request_type?.replace('_', ' ')}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Date:</strong> {new Date(selectedRequest.request_date).toLocaleDateString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    <strong>Status:</strong> {selectedRequest.approval_status}
                  </Typography>
                </Grid>
              </Grid>

              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong>Reason:</strong>
              </Typography>
              <Paper sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
                <Typography variant="body2">
                  {selectedRequest.reason}
                </Typography>
              </Paper>

              {/* Company Information (if applicable) */}
              {selectedRequest.company_name && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Company Information
                  </Typography>
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Business sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          <strong>Company:</strong> {selectedRequest.company_name}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ ml: 4, mb: 2 }}>
                        {selectedRequest.company_address}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <CalendarToday sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          <strong>Joining Date:</strong> {selectedRequest.joining_date}
                        </Typography>
                      </Box>
                      {selectedRequest.salary_package && (
                        <Typography variant="body2" sx={{ ml: 4 }}>
                          <strong>Package:</strong> {selectedRequest.salary_package}
                        </Typography>
                      )}
                    </Grid>
                  </Grid>

                  {/* Contact Information */}
                  {selectedRequest.contact_person && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <strong>Contact Person:</strong> {selectedRequest.contact_person}
                      </Typography>
                      {selectedRequest.contact_email && (
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Email sx={{ mr: 1, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {selectedRequest.contact_email}
                          </Typography>
                        </Box>
                      )}
                      {selectedRequest.contact_phone && (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Phone sx={{ mr: 1, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {selectedRequest.contact_phone}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  )}
                </>
              )}

              {/* Approval Timeline */}
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Approval Timeline
              </Typography>
              <List dense>
                {selectedRequest.approvals?.map((approval, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {getStatusIcon(approval.status)}
                    </ListItemIcon>
                    <ListItemText
                      primary={approval.department}
                      secondary={
                        <Box>
                          <Typography variant="caption" display="block">
                            Status: {approval.status.toUpperCase()}
                          </Typography>
                          {approval.comments && (
                            <Typography variant="caption" color="text.secondary">
                              Comments: {approval.comments}
                            </Typography>
                          )}
                          {approval.approved_at && (
                            <Typography variant="caption" display="block">
                              Date: {new Date(approval.approved_at).toLocaleString()}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approval Action Dialog */}
      <Dialog
        open={approvalDialogOpen}
        onClose={() => setApprovalDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {approvalData.action === 'approved' ? 'Approve' : 'Reject'} NOC Request
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body1" sx={{ mb: 3 }}>
              Are you sure you want to {approvalData.action === 'approved' ? 'approve' : 'reject'} this NOC request?
            </Typography>
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Comments (Optional)"
              value={approvalData.comments}
              onChange={(e) => setApprovalData({ ...approvalData, comments: e.target.value })}
              placeholder={`Add comments for ${approvalData.action === 'approved' ? 'approval' : 'rejection'}...`}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setApprovalDialogOpen(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color={approvalData.action === 'approved' ? 'success' : 'error'}
            onClick={submitApproval}
            disabled={submitting}
          >
            {submitting ? 'Processing...' : `${approvalData.action === 'approved' ? 'Approve' : 'Reject'}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default HODDashboard
