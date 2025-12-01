import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/apiService';

const Register = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    collegeEmail: '',
    phoneNumber: '',
    role: 'STUDENT', // Only students can register
    usn: '',
    department: '',
    semester: ''
  });

  const departments = ['CSE', 'ISE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA'];
  const semesters = ['SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8'];

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Auto-complete email domain
  const handleEmailChange = (value) => {
    setFormData({ ...formData, collegeEmail: value });
  };

  // Get full email for submission
  const getFullEmail = (email) => {
    if (!email.includes('@')) {
      return email + '.nc@cambridge.edu.in';
    }
    return email;
  };

  // Parse USN and extract department & semester
  const parseUSN = (usn) => {
    if (!usn || usn.length !== 10) return { department: '', semester: '', error: '' };

    // Extract components: 1AJ23CS402
    // Position 0-2: College (1AJ) - MUST be "1AJ"
    // Position 3-4: Year (23)
    // Position 5-6: Department code (CS, CY, AI, DS, ME, EC)
    // Position 7-9: Roll number (001-399: Regular students, 400-999: Diploma/Lateral entry students)
    
    const collegeCode = usn.substring(0, 3).toUpperCase(); // "1AJ"
    
    // Validate - ONLY "1AJ" is valid
    if (collegeCode !== '1AJ') {
      return { 
        department: '', 
        semester: '', 
        error: `Invalid college code "${collegeCode}". Must start with "1AJ" for CITNC` 
      };
    }
    
    const yearCode = usn.substring(3, 5); // "23"
    const deptCode = usn.substring(5, 7).toUpperCase(); // "CS"
    const rollNumStr = usn.substring(7, 10); // "402"
    const rollNum = parseInt(rollNumStr); // 402

    // Validate roll number: Must be between 001 and 999
    if (rollNum === 0 || isNaN(rollNum)) {
      return { 
        department: '', 
        semester: '', 
        error: `Invalid roll number "${rollNumStr}". Roll number must be between 001 and 999` 
      };
    }

    // Calculate join year and validate
    const joinYear = 2000 + parseInt(yearCode); // 23 -> 2023
    const currentYear = 2025;
    
    // Validate year: Only reject future years (allow alumni from past years)
    if (joinYear > currentYear) {
      return { 
        department: '', 
        semester: '', 
        error: `Invalid year "${yearCode}" (${joinYear}). Year cannot be in the future` 
      };
    }

    // Map department codes
    const deptMap = {
      'CS': 'CSE',
      'CY': 'CSE', // Cyber Security
      'AI': 'CSE', // Artificial Intelligence
      'DS': 'CSE', // Data Science
      'ME': 'MECH',
      'EC': 'ECE'
    };

    const department = deptMap[deptCode] || '';
    
    // If department code is invalid, return empty
    if (!department) {
      return { 
        department: '', 
        semester: '', 
        error: `Invalid department code "${deptCode}". Valid codes: CS, CY, AI, DS, ME, EC` 
      };
    }

    // Roll number >= 400 indicates Diploma/Lateral entry students
    const isDiplomaStudent = rollNum >= 400;

    let semester = '';
    if (department) {
      if (isDiplomaStudent) {
        // Diploma/Lateral entry students: Start in SEM_3, study with previous batch
        const yearsFromJoin = currentYear - (joinYear - 1);
        const semNumber = (yearsFromJoin * 2) + 1; // Odd semester
        semester = `SEM_${Math.min(semNumber, 8)}`;
      } else {
        // Regular students (roll < 400): Start in SEM_1
        const yearsFromJoin = currentYear - joinYear;
        const semNumber = (yearsFromJoin * 2) + 1; // Odd semester
        semester = `SEM_${Math.min(semNumber, 8)}`;
      }
    }

    return { department, semester, error: '' };
  };

  // Handle USN change and auto-fill department & semester
  const handleUSNChange = (value) => {
    const usn = value.toUpperCase();
    setFormData({ ...formData, usn, department: '', semester: '', usnError: '' });

    // Auto-detect department and semester
    if (usn.length === 10) {
      const { department, semester, error } = parseUSN(usn);
      if (department && semester) {
        setFormData(prev => ({ ...prev, usn, department, semester, usnError: '' }));
        toast.success(`Auto-detected: ${department}, ${semester.replace('SEM_', 'Semester ')}`);
      } else {
        // Invalid USN format - show specific error
        setFormData(prev => ({ ...prev, usn, usnError: error }));
        toast.error(error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Ensure role is always STUDENT for public registration
      const dataToSubmit = { 
        ...formData, 
        role: 'STUDENT',
        collegeEmail: getFullEmail(formData.collegeEmail)
      };
      
      // Remove leading 0 from phone number if present
      if (dataToSubmit.phoneNumber.startsWith('0')) {
        dataToSubmit.phoneNumber = dataToSubmit.phoneNumber.substring(1);
      }

      await authService.register(dataToSubmit);
      toast.success('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors?.[0]?.msg ||
                          'Registration failed';
      
      // Check if user already exists
      if (error.response?.status === 400 && 
          (errorMessage.includes('already exists') || errorMessage.includes('User already exists'))) {
        toast.info('Account already exists. Redirecting to login...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        toast.error(errorMessage);
        console.error('Registration error:', error.response?.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🎓</div>
            <h2 className="text-3xl font-bold text-slate-900">Student Registration</h2>
            <p className="text-slate-600 mt-2">Create your student account to access CITNC ERP System</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Email or Username *
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="collegeEmail"
                  required
                  value={formData.collegeEmail}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="gowrish.cse"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                />
                {!formData.collegeEmail.includes('@') && formData.collegeEmail.length > 0 && (
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-400">
                    .nc@cambridge.edu.in
                  </div>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Enter your username (e.g., "gowrish.cse")
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phoneNumber"
                required
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="9876543210 or 06361184577"
                pattern="[0-9]{10,11}"
                maxLength="11"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
              />
              <p className="text-sm text-slate-500 mt-1">
                10-digit phone number (leading 0 will be removed automatically)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                USN (University Seat Number) *
              </label>
              <input
                type="text"
                name="usn"
                required
                value={formData.usn}
                onChange={(e) => handleUSNChange(e.target.value)}
                placeholder="1AJ23CS402"
                maxLength={10}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow uppercase"
              />
              <p className="text-sm text-slate-500 mt-1">
                Format: 1AJ23CS402 (Department & Semester will be auto-detected)
              </p>
            </div>

            {/* Show auto-detected values or error */}
            {formData.usn.length === 10 && (
              <>
                {formData.department && formData.semester ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-800">
                      ✓ <strong>Auto-detected:</strong> {formData.department} Department, {formData.semester.replace('SEM_', 'Semester ')}
                    </p>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm text-red-800">
                      ✗ <strong>Invalid USN!</strong> {formData.usnError || 'Check format: Must start with "1AJ", valid year (not future), and valid department code (CS/CY/AI/DS/ME/EC)'}
                    </p>
                  </div>
                )}
              </>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> After registration, you will receive an OTP on your college email for verification. 
                Please check your email inbox (and spam folder). Staff accounts are created by administrators.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner border-2 border-white border-t-transparent w-5 h-5"></div>
                  Creating Account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:text-primary-dark font-medium">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
