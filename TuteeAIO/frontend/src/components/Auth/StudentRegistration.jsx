import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL, getEndpointUrl } from '../../config/api.js';

const StudentRegistration = () => {
  const [formData, setFormData] = useState({
    usn: '',
    college_email: '',
    password: '',
    confirm_password: '',
    first_name: '',
    last_name: ''
  });
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Registration, 2: OTP Verification
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegistration = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');    try {
      // First register the student
      await axios.post(getEndpointUrl('auth', 'register'), formData);
      
      // Then generate OTP
      await axios.post(getEndpointUrl('auth', 'generate_otp'), {
        email: formData.college_email
      });

      setMessage('Registration successful! OTP sent to your email.');
      setStep(2);
    } catch (error) {
      setMessage(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerification = async (e) => {
    e.preventDefault();
    setLoading(true);    try {
      await axios.post(getEndpointUrl('auth', 'verify_otp'), {
        email: formData.college_email,
        otp: otp
      });

      setMessage('Email verified successfully! You can now login.');
      // Redirect to login page
    } catch (error) {
      setMessage('Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const containerStyle = {
    maxWidth: '400px',
    margin: '50px auto',
    padding: '30px',
    border: '1px solid #ddd',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    fontFamily: 'Arial, sans-serif'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '14px'
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '16px',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.6 : 1
  };

  const messageStyle = {
    padding: '10px',
    margin: '10px 0',
    borderRadius: '5px',
    backgroundColor: message.includes('successful') ? '#d4edda' : '#f8d7da',
    color: message.includes('successful') ? '#155724' : '#721c24',
    border: `1px solid ${message.includes('successful') ? '#c3e6cb' : '#f5c6cb'}`
  };

  if (step === 1) {
    return (
      <div style={containerStyle}>
        <h2>Student Registration</h2>
        <form onSubmit={handleRegistration}>
          <input
            type="text"
            name="usn"
            placeholder="USN (e.g., 1AJ23CS175)"
            value={formData.usn}
            onChange={handleInputChange}
            style={inputStyle}
            required
          />
          <input
            type="email"
            name="college_email"
            placeholder="College Email"
            value={formData.college_email}
            onChange={handleInputChange}
            style={inputStyle}
            required
          />
          <input
            type="text"
            name="first_name"
            placeholder="First Name"
            value={formData.first_name}
            onChange={handleInputChange}
            style={inputStyle}
            required
          />
          <input
            type="text"
            name="last_name"
            placeholder="Last Name"
            value={formData.last_name}
            onChange={handleInputChange}
            style={inputStyle}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleInputChange}
            style={inputStyle}
            required
          />
          <input
            type="password"
            name="confirm_password"
            placeholder="Confirm Password"
            value={formData.confirm_password}
            onChange={handleInputChange}
            style={inputStyle}
            required
          />
          
          {message && <div style={messageStyle}>{message}</div>}
          
          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2>Email Verification</h2>
      <p>Enter the OTP sent to {formData.college_email}</p>
      <form onSubmit={handleOTPVerification}>
        <input
          type="text"
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          style={inputStyle}
          maxLength={6}
          required
        />
        
        {message && <div style={messageStyle}>{message}</div>}
        
        <button type="submit" style={buttonStyle} disabled={loading}>
          {loading ? 'Verifying...' : 'Verify OTP'}
        </button>
      </form>
    </div>
  );
};

export default StudentRegistration;
