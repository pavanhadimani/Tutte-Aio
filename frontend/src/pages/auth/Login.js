import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/apiService';

const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login, staffLogin } = useAuth();
  const [loginType, setLoginType] = useState('student'); // 'student' or 'staff'
  const [step, setStep] = useState(1); // 1: email, 2: OTP (for students only)
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    collegeEmail: '',
    password: '',
    otpCode: ''
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Auto-complete email domain
  const handleEmailChange = (value) => {
    // If user types without domain, auto-add it
    if (!value.includes('@') && value.length > 0) {
      setFormData({ ...formData, collegeEmail: value });
    } else {
      setFormData({ ...formData, collegeEmail: value });
    }
  };

  // Get full email for submission
  const getFullEmail = (email) => {
    if (!email.includes('@')) {
      // For staff, just add @cambridge.edu.in
      // For students, they should include .nc in their username (e.g., gowrish.cse.nc)
      if (loginType === 'staff') {
        return email + '@cambridge.edu.in';
      } else {
        return email + '.nc@cambridge.edu.in';
      }
    }
    return email;
  };

  // Staff Password Login
  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const fullEmail = getFullEmail(formData.collegeEmail);
      console.log('🔐 Attempting staff login with:', fullEmail);
      await staffLogin(fullEmail, formData.password);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Staff login error:', error);
      toast.error(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  // Student OTP Login - Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const fullEmail = getFullEmail(formData.collegeEmail);
      await authService.sendLoginOTP(fullEmail);
      toast.success('OTP sent to your college email!');
      setFormData({ ...formData, collegeEmail: fullEmail }); // Store full email for OTP verification
      setStep(2);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Student OTP Login - Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(formData.collegeEmail, formData.otpCode);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    try {
      await authService.resendOTP(formData.collegeEmail, 'LOGIN');
      toast.success('OTP resent successfully!');
    } catch (error) {
      toast.error('Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🎓</div>
            <h2 className="text-3xl font-bold text-slate-900">Welcome Back</h2>
            <p className="text-slate-600 mt-2">Sign in to your CITNC ERP account</p>
          </div>

          {/* Login Type Tabs */}
          <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setLoginType('student');
                setStep(1);
                setFormData({ collegeEmail: '', password: '', otpCode: '' });
              }}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                loginType === 'student'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              👨‍🎓 Student
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginType('staff');
                setStep(1);
                setFormData({ collegeEmail: '', password: '', otpCode: '' });
              }}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                loginType === 'staff'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              👨‍💼 Staff
            </button>
          </div>

          {/* Staff Login Form */}
          {loginType === 'staff' && (
            <form onSubmit={handleStaffLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Email or Username *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="library"
                    value={formData.collegeEmail}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                  />
                  {!formData.collegeEmail.includes('@') && formData.collegeEmail.length > 0 && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-400">
                      .nc@cambridge.edu.in
                    </div>
                  )}
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  Enter your username (e.g., "library")
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="spinner border-2 border-white border-t-transparent w-5 h-5"></div>
                    Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          )}

          {/* Student OTP Login Form */}
          {loginType === 'student' && (
            <>
              {step === 1 ? (
                <form onSubmit={handleSendOTP} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">
                      Email or Username *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="gowrish.cse"
                        value={formData.collegeEmail}
                        onChange={(e) => handleEmailChange(e.target.value)}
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

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="spinner border-2 border-white border-t-transparent w-5 h-5"></div>
                        Sending OTP...
                      </span>
                    ) : (
                      'Send OTP'
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-800">
                      OTP sent to <strong>{formData.collegeEmail}</strong>
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">
                      Enter OTP *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="000000"
                      maxLength={6}
                      value={formData.otpCode}
                      onChange={(e) => setFormData({ ...formData, otpCode: e.target.value.replace(/\D/g, '') })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-center text-2xl tracking-widest focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || formData.otpCode.length !== 6}
                    className="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="spinner border-2 border-white border-t-transparent w-5 h-5"></div>
                        Verifying...
                      </span>
                    ) : (
                      'Verify & Login'
                    )}
                  </button>

                  <div className="flex items-center justify-between text-sm">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-slate-600 hover:text-primary transition-colors"
                    >
                      ← Change Email
                    </button>
                    <button
                      type="button"
                      onClick={handleResendOTP}
                      disabled={loading}
                      className="text-primary hover:text-primary-dark transition-colors disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              {loginType === 'student' ? "Don't have an account?" : 'Students only'}{' '}
              {loginType === 'student' && (
                <Link to="/register" className="text-primary hover:text-primary-dark font-medium">
                  Register now
                </Link>
              )}
            </p>
          </div>

          {loginType === 'student' && (
            <div className="mt-4 text-xs text-center text-slate-500">
              💡 Check console for OTP (email service not configured)
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
