import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { CssBaseline, Box } from '@mui/material'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Import components
import Header from './components/Layout/Header'
import Home from './components/Home/Home'
import Login from './components/Auth/Login'
import Register from './components/Auth/Register'
import ForgotPassword from './components/Auth/ForgotPassword'
import StudentDashboard from './components/Student/Dashboard'
import DepartmentDashboard from './components/Department/DepartmentDashboard'
import HODDashboard from './components/HOD/HODDashboard'
import NOCSelection from './components/Student/NOCSelection'
import ExamHallTicketNOC from './components/Student/ExamHallTicketNOC'
import DocumentReturnNOC from './components/Student/DocumentReturnNOC'
import ProtectedRoute from './components/Auth/ProtectedRoute'

// Import context
import { AuthProvider } from './context/AuthContext'

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                
                {/* Protected Student Routes */}
                <Route 
                  path="/student/dashboard" 
                  element={
                    <ProtectedRoute userType="student">
                      <StudentDashboard />
                    </ProtectedRoute>
                  } 
                />                <Route 
                  path="/student/create-noc" 
                  element={
                    <ProtectedRoute userType="student">
                      <NOCSelection />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/student/noc-selection" 
                  element={
                    <ProtectedRoute userType="student">
                      <NOCSelection />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/student/create-noc/exam-hall-ticket" 
                  element={
                    <ProtectedRoute userType="student">
                      <ExamHallTicketNOC />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/student/create-noc/document-return" 
                  element={
                    <ProtectedRoute userType="student">
                      <DocumentReturnNOC />
                    </ProtectedRoute>
                  } 
                />
                  {/* Protected Department Routes */}
                <Route 
                  path="/department/dashboard" 
                  element={
                    <ProtectedRoute userType="department">
                      <DepartmentDashboard />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Protected HOD Routes */}
                <Route 
                  path="/hod/dashboard" 
                  element={
                    <ProtectedRoute userType="hod">
                      <HODDashboard />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Redirect unknown routes */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Box>
          </Box>
          
          {/* Toast notifications */}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
