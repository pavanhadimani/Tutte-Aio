import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { CheckCircleIcon, XCircleIcon, EyeIcon } from '../../components/common/Icons';

const PaymentVerification = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verificationForm, setVerificationForm] = useState({
    action: 'VERIFIED',
    verificationRemarks: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPendingPayments();
  }, []);

  const fetchPendingPayments = async () => {
    try {
      const response = await api.get('/fees/pending-verifications');
      setPayments(response.data.data.transactions);
    } catch (error) {
      console.error('Fetch pending payments error:', error);
      toast.error('Failed to load pending payments');
    } finally {
      setLoading(false);
    }
  };

  const viewScreenshot = async (paymentId) => {
    try {
      const response = await api.get(`/fees/screenshot/${paymentId}`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('View screenshot error:', error);
      toast.error('Failed to view screenshot');
    }
  };

  const handleVerifyClick = (payment) => {
    setSelectedPayment(payment);
    setShowVerifyModal(true);
    setVerificationForm({
      action: 'VERIFIED',
      verificationRemarks: ''
    });
  };

  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await api.put(`/fees/verify/${selectedPayment.id}`, verificationForm);
      
      toast.success(`Payment ${verificationForm.action.toLowerCase()} successfully!`);
      setShowVerifyModal(false);
      setSelectedPayment(null);
      
      // Refresh the list
      fetchPendingPayments();
    } catch (error) {
      console.error('Verification error:', error);
      toast.error(error.response?.data?.error || 'Failed to process verification');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Payment Verification</h1>
        <p className="text-gray-600 mt-1">Review and verify student payment submissions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-800">Pending Verification</p>
              <p className="text-3xl font-bold text-yellow-900 mt-2">{payments.length}</p>
            </div>
            <ExclamationCircleIcon className="w-12 h-12 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Pending Payments Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Pending Payments</h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <CheckCircleIcon className="w-16 h-16 mx-auto mb-2 text-gray-300" />
            <p>No pending payments to verify</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment Mode
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    UPI Transaction ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(payment.createdAt).toLocaleDateString()}
                      <br />
                      <span className="text-xs text-gray-500">
                        {new Date(payment.createdAt).toLocaleTimeString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="font-semibold">{payment.user.name}</div>
                      <div className="text-gray-600">{payment.user.usn}</div>
                      <div className="text-xs text-gray-500">
                        {payment.user.department} - {payment.user.semester?.replace('SEM_', 'Sem ')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      ₹{parseFloat(payment.amountPaid).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {payment.paymentMode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {payment.upiTransactionId || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {payment.feeCategory}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => viewScreenshot(payment.id)}
                          className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                          title="View Screenshot"
                        >
                          <EyeIcon className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() => handleVerifyClick(payment)}
                          className="text-green-600 hover:text-green-700 font-medium flex items-center gap-1"
                          title="Verify Payment"
                        >
                          <CheckCircleIcon className="w-4 h-4" />
                          Verify
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verification Modal */}
      {showVerifyModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Verify Payment</h2>
                <button
                  onClick={() => setShowVerifyModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Payment Details */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Payment Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Student:</span>
                    <p className="font-semibold">{selectedPayment.user.name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">USN:</span>
                    <p className="font-semibold">{selectedPayment.user.usn}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Amount:</span>
                    <p className="font-semibold">₹{parseFloat(selectedPayment.amountPaid).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Payment Mode:</span>
                    <p className="font-semibold">{selectedPayment.paymentMode}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">UPI Transaction ID:</span>
                    <p className="font-semibold">{selectedPayment.upiTransactionId || '-'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Category:</span>
                    <p className="font-semibold">{selectedPayment.feeCategory}</p>
                  </div>
                </div>
                {selectedPayment.remarks && (
                  <div className="mt-3">
                    <span className="text-gray-600">Student Remarks:</span>
                    <p className="font-semibold">{selectedPayment.remarks}</p>
                  </div>
                )}
              </div>

              <form onSubmit={handleVerificationSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Verification Decision *
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setVerificationForm({...verificationForm, action: 'VERIFIED'})}
                        className={`p-4 border-2 rounded-lg flex items-center justify-center gap-2 transition ${
                          verificationForm.action === 'VERIFIED'
                            ? 'border-green-500 bg-green-50 text-green-700'
                            : 'border-gray-300 hover:border-green-300'
                        }`}
                      >
                        <CheckCircleIcon className="w-6 h-6" />
                        Verify & Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => setVerificationForm({...verificationForm, action: 'REJECTED'})}
                        className={`p-4 border-2 rounded-lg flex items-center justify-center gap-2 transition ${
                          verificationForm.action === 'REJECTED'
                            ? 'border-red-500 bg-red-50 text-red-700'
                            : 'border-gray-300 hover:border-red-300'
                        }`}
                      >
                        <XCircleIcon className="w-6 h-6" />
                        Reject
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Remarks {verificationForm.action === 'REJECTED' && '(Required)'}
                    </label>
                    <textarea
                      value={verificationForm.verificationRemarks}
                      onChange={(e) => setVerificationForm({...verificationForm, verificationRemarks: e.target.value})}
                      required={verificationForm.action === 'REJECTED'}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      rows="3"
                      placeholder={
                        verificationForm.action === 'VERIFIED'
                          ? 'Optional remarks about the verification'
                          : 'Reason for rejection (required)'
                      }
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`flex-1 text-white px-6 py-3 rounded-lg disabled:opacity-50 ${
                      verificationForm.action === 'VERIFIED'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {submitting ? 'Processing...' : `${verificationForm.action === 'VERIFIED' ? 'Verify' : 'Reject'} Payment`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowVerifyModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ExclamationCircleIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default PaymentVerification;
