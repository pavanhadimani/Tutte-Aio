import React from 'react'
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material'
import {
  School,
  Assignment,
  Approval,
  Dashboard,
  CheckCircle,
  ArrowForward
} from '@mui/icons-material'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const Home = () => {
  const navigate = useNavigate()
  const { isAuthenticated, isStudent, isDepartment, isHOD } = useAuth()

  const handleGetStarted = () => {
    if (isAuthenticated) {
      if (isStudent) {
        navigate('/student/dashboard')
      } else if (isDepartment) {
        navigate('/department/dashboard')
      } else if (isHOD) {
        navigate('/hod/dashboard')
      }
    } else {
      navigate('/register')
    }
  }

  const features = [
    {
      icon: <School color="primary" />,
      title: 'Student Registration',
      description: 'Easy registration with USN validation and email verification'
    },
    {
      icon: <Assignment color="primary" />,
      title: 'NOC Requests',
      description: 'Create and submit No Objection Certificate requests online'
    },
    {
      icon: <Approval color="primary" />,
      title: 'Department Approval',
      description: 'Streamlined approval workflow through multiple departments'
    },
    {
      icon: <Dashboard color="primary" />,
      title: 'Real-time Tracking',
      description: 'Track your NOC request status in real-time with detailed updates'
    }
  ]

  const workflow = [
    'Student registers with USN and verifies email',
    'Student creates NOC request with purpose and documents',
    'Request goes through 4 departments: Exam Cell → Library → Accounts → HOD',
    'Each department reviews and approves/rejects with comments',
    'Student receives final approval or rejection with feedback'
  ]

  return (
    <Container maxWidth="lg">
      {/* Hero Section */}
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          🎓 TuteeAIO
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          Student No Objection Certificate Request System
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
          Streamline your NOC request process with our modern, efficient system designed 
          for students and educational institutions.
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleGetStarted}
            endIcon={<ArrowForward />}
            sx={{ px: 4, py: 1.5 }}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
          </Button>
          
          {!isAuthenticated && (
            <Button
              variant="outlined"
              size="large"
              component={Link}
              to="/login"
              sx={{ px: 4, py: 1.5 }}
            >
              Login
            </Button>
          )}
        </Box>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: 6 }}>
        <Typography variant="h4" component="h2" textAlign="center" gutterBottom>
          Key Features
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                  <Box sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" component="h3" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Workflow Section */}
      <Box sx={{ py: 6 }}>
        <Typography variant="h4" component="h2" textAlign="center" gutterBottom>
          How It Works
        </Typography>
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <List>
              {workflow.map((step, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <Chip 
                      label={index + 1} 
                      color="primary" 
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </ListItemIcon>
                  <ListItemText primary={step} />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Box>

      {/* User Types Section */}
      <Box sx={{ py: 6 }}>
        <Typography variant="h4" component="h2" textAlign="center" gutterBottom>
          User Types
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2 }}>
          <Grid item xs={12} md={4}>
            <Card sx={{ textAlign: 'center', p: 3 }}>
              <School sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Students
              </Typography>
              <Typography color="text.secondary">
                Create and track NOC requests with real-time status updates
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card sx={{ textAlign: 'center', p: 3 }}>
              <Approval sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Departments
              </Typography>
              <Typography color="text.secondary">
                Review, approve, or reject NOC requests with detailed comments
              </Typography>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card sx={{ textAlign: 'center', p: 3 }}>
              <Dashboard sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Administrators
              </Typography>
              <Typography color="text.secondary">
                Manage users, monitor system activity, and generate reports
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* CTA Section */}
      {!isAuthenticated && (
        <Box sx={{ py: 6, textAlign: 'center', bgcolor: 'primary.main', color: 'white', borderRadius: 2, my: 4 }}>
          <Typography variant="h5" gutterBottom>
            Ready to Get Started?
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Join thousands of students who have streamlined their NOC process
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            component={Link}
            to="/register"
            sx={{ px: 4, py: 1.5 }}
          >
            Register Now
          </Button>
        </Box>
      )}
    </Container>
  )
}

export default Home
