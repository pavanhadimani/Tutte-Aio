import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import NOCList from './pages/noc/NOCList';
import NOCCreate from './pages/noc/NOCCreate';
import NOCDetail from './pages/noc/NOCDetail';
import Approvals from './pages/staff/Approvals';
import PaymentVerification from './pages/staff/PaymentVerification';
import TimetablePage from './pages/timetable/TimetablePage';
import TimetableManagePage from './pages/timetable/TimetableManagePage';
import EventDetail from './pages/academics/EventDetail';
import InternalTests from './pages/academics/InternalTests';
import Practicals from './pages/academics/Practicals';
import SemesterExams from './pages/academics/SemesterExams';
import Assignments from './pages/academics/Assignments';
import MaterialsList from './pages/materials/MaterialsList';
import MaterialUpload from './pages/materials/MaterialUpload';
import FeesDashboard from './pages/fees/FeesDashboard';
import FeesHistory from './pages/fees/FeesHistory';
import DocumentVault from './pages/documents/DocumentVault';
import Attendance from './pages/attendance/Attendance';
import Grades from './pages/grades/Grades';
import Library from './pages/library/Library';
import StudentManagement from './pages/staff/StudentManagement';
import Reports from './pages/reports/Reports';

// Coming Soon Pages
import ComingSoon from './pages/ComingSoon';
import Unauthorized from './pages/Unauthorized';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected Routes - All Users */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } 
          />

          {/* Student Routes */}
          <Route 
            path="/noc" 
            element={
              <PrivateRoute allowedRoles={['STUDENT']}>
                <NOCList />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/noc/create" 
            element={
              <PrivateRoute allowedRoles={['STUDENT']}>
                <NOCCreate />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/noc/:id" 
            element={
              <PrivateRoute>
                <NOCDetail />
              </PrivateRoute>
            } 
          />

          {/* Staff Routes */}
          <Route 
            path="/approvals" 
            element={
              <PrivateRoute allowedRoles={['LIBRARY_STAFF', 'HOD', 'ACCOUNTS_SECTION', 'EXAM_SECTION']}>
                <Approvals />
              </PrivateRoute>
            } 
          />
          
          <Route 
            path="/payment-verification" 
            element={
              <PrivateRoute allowedRoles={['ACCOUNTS_SECTION', 'HOD', 'ADMIN']}>
                <PaymentVerification />
              </PrivateRoute>
            } 
          />

          {/* Academic Events Routes */}
          <Route 
            path="/academics/internal-tests" 
            element={
              <PrivateRoute>
                <InternalTests />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/academics/practicals" 
            element={
              <PrivateRoute>
                <Practicals />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/academics/semester-exams" 
            element={
              <PrivateRoute>
                <SemesterExams />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/academics/assignments" 
            element={
              <PrivateRoute>
                <Assignments />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/academics/events/:id" 
            element={
              <PrivateRoute>
                <EventDetail />
              </PrivateRoute>
            } 
          />

          {/* Coming Soon Routes - Phase 3+ */}
          <Route path="/courses" element={<ComingSoon title="Course Management" />} />
          
          {/* Attendance Route */}
          <Route 
            path="/attendance" 
            element={
              <PrivateRoute allowedRoles={['STUDENT']}>
                <Attendance />
              </PrivateRoute>
            } 
          />
          
          {/* Grades Route */}
          <Route 
            path="/grades" 
            element={
              <PrivateRoute allowedRoles={['STUDENT']}>
                <Grades />
              </PrivateRoute>
            } 
          />
          {/* Timetable Routes */}
          <Route path="/timetable" element={<TimetablePage />} />
          <Route
            path="/timetable/manage"
            element={
              <PrivateRoute allowedRoles={['HOD', 'ADMIN', 'FACULTY']}>
                <TimetableManagePage />
              </PrivateRoute>
            }
          />

          {/* Study Materials Routes */}
          <Route 
            path="/materials" 
            element={
              <PrivateRoute>
                <MaterialsList />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/materials/upload" 
            element={
              <PrivateRoute allowedRoles={['HOD', 'ADMIN', 'FACULTY']}>
                <MaterialUpload />
              </PrivateRoute>
            } 
          />

          {/* Fee Management Routes */}
          <Route 
            path="/fees" 
            element={
              <PrivateRoute>
                <FeesDashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/fees/history" 
            element={
              <PrivateRoute>
                <FeesHistory />
              </PrivateRoute>
            } 
          />

          {/* Document Vault Route */}
          <Route 
            path="/documents" 
            element={
              <PrivateRoute>
                <DocumentVault />
              </PrivateRoute>
            } 
          />

          {/* Coming Soon Routes - Phase 5+ */}
          <Route path="/chatbot" element={<ComingSoon title="AI Chatbot" />} />
          
          {/* Library Route */}
          <Route 
            path="/library" 
            element={
              <PrivateRoute allowedRoles={['STUDENT']}>
                <Library />
              </PrivateRoute>
            } 
          />
          
          <Route path="/events" element={<ComingSoon title="Events & Notices" />} />
          <Route path="/exam" element={<ComingSoon title="Examination Module" />} />
          <Route path="/faculty" element={<ComingSoon title="Faculty Management" />} />
          
          {/* Student Management Route (Staff Only) */}
          <Route 
            path="/students" 
            element={
              <PrivateRoute allowedRoles={['HOD', 'ADMIN', 'FACULTY']}>
                <StudentManagement />
              </PrivateRoute>
            } 
          />
          
          {/* Reports Route (Staff Only) */}
          <Route 
            path="/reports" 
            element={
              <PrivateRoute allowedRoles={['HOD', 'ADMIN', 'FACULTY']}>
                <Reports />
              </PrivateRoute>
            } 
          />
          <Route path="/admin" element={<ComingSoon title="Admin Controls" />} />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default App;
