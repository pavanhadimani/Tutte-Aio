import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { 
  CreditCardIcon, 
  DocumentTextIcon, 
  CheckCircleIcon,
  ExclamationCircleIcon,
  UploadIcon 
} from '../../components/common/Icons';

const FeesDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [feeData, setFeeData] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amountPaid: '',
    paymentMode: 'UPI',
    feeCategory: 'TUITION',
    upiTransactionId: '',
    remarks: '',
    screenshot: null
  });

  useEffect(() => {
    fetchFeeData();
    fetchRecentTransactions();
  }, []);

  const fetchFeeData = async () => {
    try {
      const response = await api.get('/fees/pending');
      setFeeData(response.data.data);
    } catch (error) {
      console.error('Fetch fee data error:', error);
      toast.error('Failed to load fee information');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentTransactions = async () => {
    try {
      const response = await api.get('/fees/history?limit=5');
      setRecentTransactions(response.data.data.transactions);
    } catch (error) {
      console.error('Fetch transactions error:', error);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    
    if (!paymentForm.screenshot) {
      toast.error('Please upload payment screenshot');
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append('amountPaid', paymentForm.amountPaid);
    formData.append('paymentMode', paymentForm.paymentMode);
    formData.append('feeCategory', paymentForm.feeCategory);
    formData.append('upiTransactionId', paymentForm.upiTransactionId);
    formData.append('remarks', paymentForm.remarks);
    formData.append('screenshot', paymentForm.screenshot);

    try {
      await api.post('/fees/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success('Payment submitted successfully! Awaiting verification from Accounts Section.');
      setShowPaymentModal(false);
      setPaymentForm({
        amountPaid: '',
        paymentMode: 'UPI',
        feeCategory: 'TUITION',
        upiTransactionId: '',
        remarks: '',
        screenshot: null
      });
      
      // Refresh data
      fetchFeeData();
      fetchRecentTransactions();
    } catch (error) {
      console.error('Payment submission error:', error);
      toast.error(error.response?.data?.error || 'Failed to submit payment');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadReceipt = async (transactionId) => {
    try {
      const response = await api.get(`/fees/receipt/${transactionId}`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt-${transactionId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Receipt downloaded successfully');
    } catch (error) {
      console.error('Download receipt error:', error);
      toast.error('Failed to download receipt');
    }
  };

  const viewScreenshot = async (transactionId) => {
    try {
      const response = await api.get(`/fees/screenshot/${transactionId}`, {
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

  const getPaymentModeLabel = (mode) => {
    const modes = {
      CASH: 'Cash',
      CARD: 'Card',
      UPI: 'UPI',
      ONLINE: 'Online',
      NET_BANKING: 'Net Banking',
      CHEQUE: 'Cheque',
      DD: 'DD'
    };
    return modes[mode] || mode;
  };

  const getStatusBadge = (status) => {
    const styles = {
      COMPLETED: 'bg-green-100 text-green-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      FAILED: 'bg-red-100 text-red-800'
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  const getVerificationBadge = (status) => {
    const styles = {
      VERIFIED: 'bg-green-100 text-green-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      REJECTED: 'bg-red-100 text-red-800'
    };
    const labels = {
      VERIFIED: 'Verified ✓',
      PENDING: 'Pending Verification',
      REJECTED: 'Rejected ✗'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || styles.PENDING}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Track and manage your fee payments</p>
        </div>
        <button
          onClick={() => setShowPaymentModal(true)}
          className="bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-2 w-full sm:w-auto justify-center text-sm sm:text-base"
        >
          <UploadIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          Submit Payment
        </button>
      </div>

      {/* Fee Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-5 sm:p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm opacity-90">Total Fee</span>
            <CreditCardIcon className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold">₹{feeData?.totalFee?.toLocaleString() || '0'}</p>
          <p className="text-xs opacity-90 mt-2">{feeData?.academicYear}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-5 sm:p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm opacity-90">Paid Amount</span>
            <CheckCircleIcon className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold">₹{feeData?.paidAmount?.toLocaleString() || '0'}</p>
          <p className="text-xs opacity-90 mt-2">Verified Payments</p>
        </div>

        <div className={`bg-gradient-to-br ${
          feeData?.pendingAmount > 0 ? 'from-red-500 to-red-600' : 'from-green-500 to-green-600'
        } rounded-lg shadow-lg p-5 sm:p-6 text-white sm:col-span-2 lg:col-span-1`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm opacity-90">Pending Amount</span>
            {feeData?.pendingAmount > 0 ? (
              <ExclamationCircleIcon className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
            ) : (
              <CheckCircleIcon className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
            )}
          </div>
          <p className="text-2xl sm:text-3xl font-bold">₹{feeData?.pendingAmount?.toLocaleString() || '0'}</p>
          <p className="text-xs opacity-90 mt-2">
            {feeData?.pendingAmount > 0 ? 'Payment Due' : 'All Paid'}
          </p>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Recent Transactions</h2>
          <button
            onClick={() => navigate('/fees/history')}
            className="text-blue-600 hover:text-blue-700 active:text-blue-800 font-medium text-xs sm:text-sm"
          >
            View All →
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <DocumentTextIcon className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2 text-gray-300" />
            <p className="text-sm sm:text-base">No transactions found</p>
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="block md:hidden space-y-4">
              {recentTransactions.map((txn) => (
                <div key={txn.id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-sm text-gray-500">
                        {new Date(txn.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-xl font-bold text-gray-900 mt-1">
                        ₹{parseFloat(txn.amountPaid).toLocaleString()}
                      </p>
                    </div>
                    {getVerificationBadge(txn.verificationStatus)}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                    <div>
                      <span className="text-gray-500">Payment Mode:</span>
                      <p className="font-medium text-gray-900">{getPaymentModeLabel(txn.paymentMode)}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Category:</span>
                      <p className="font-medium text-gray-900">{txn.feeCategory}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(txn.status)}`}>
                      {txn.status}
                    </span>
                    <div className="flex gap-2">
                      {txn.status === 'COMPLETED' && txn.receiptNumber && (
                        <button
                          onClick={() => downloadReceipt(txn.id)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Receipt
                        </button>
                      )}
                      {txn.paymentScreenshot && (
                        <button
                          onClick={() => viewScreenshot(txn.id)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          View
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment Mode</th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verification</th>
                    <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentTransactions.map((txn) => (
                    <tr key={txn.id} className="hover:bg-gray-50">
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(txn.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        ₹{parseFloat(txn.amountPaid).toLocaleString()}
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {getPaymentModeLabel(txn.paymentMode)}
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {txn.feeCategory}
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(txn.status)}`}>
                          {txn.status}
                        </span>
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                        {getVerificationBadge(txn.verificationStatus)}
                      </td>
                      <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm">
                        {txn.status === 'COMPLETED' && txn.receiptNumber && (
                          <button
                            onClick={() => downloadReceipt(txn.id)}
                            className="text-blue-600 hover:text-blue-700 mr-3"
                          >
                            Download Receipt
                          </button>
                        )}
                        {txn.paymentScreenshot && (
                          <button
                            onClick={() => viewScreenshot(txn.id)}
                            className="text-green-600 hover:text-green-700"
                          >
                            View Screenshot
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Payment Submission Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Submit Payment</h2>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-gray-500 hover:text-gray-700 p-1"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handlePaymentSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount Paid *
                    </label>
                    <input
                      type="number"
                      required
                      value={paymentForm.amountPaid}
                      onChange={(e) => setPaymentForm({...paymentForm, amountPaid: e.target.value})}
                      className="w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                      placeholder="Enter amount"
                      min="1"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Mode *
                    </label>
                    <select
                      value={paymentForm.paymentMode}
                      onChange={(e) => setPaymentForm({...paymentForm, paymentMode: e.target.value})}
                      className="w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    >
                      <option value="UPI">UPI</option>
                      <option value="ONLINE">Online Banking</option>
                      <option value="CASH">Cash</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fee Category *
                    </label>
                    <select
                      value={paymentForm.feeCategory}
                      onChange={(e) => setPaymentForm({...paymentForm, feeCategory: e.target.value})}
                      className="w-full px-3 sm:px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    >
                      <option value="TUITION">Tuition Fee</option>
                      <option value="EXAM">Exam Fee</option>
                      <option value="LIBRARY">Library Fee</option>
                      <option value="OTHER">Other Fees</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      UPI Transaction ID
                    </label>
                    <input
                      type="text"
                      value={paymentForm.upiTransactionId}
                      onChange={(e) => setPaymentForm({...paymentForm, upiTransactionId: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter UPI transaction ID (if applicable)"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Screenshot * (JPEG, PNG, PDF - Max 5MB)
                    </label>
                    <input
                      type="file"
                      required
                      accept="image/jpeg,image/png,application/pdf"
                      onChange={(e) => setPaymentForm({...paymentForm, screenshot: e.target.files[0]})}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    {paymentForm.screenshot && (
                      <p className="text-sm text-green-600 mt-1">
                        ✓ {paymentForm.screenshot.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Remarks (Optional)
                    </label>
                    <textarea
                      value={paymentForm.remarks}
                      onChange={(e) => setPaymentForm({...paymentForm, remarks: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      rows="3"
                      placeholder="Any additional information"
                    />
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4 mt-4">
                  <p className="text-xs sm:text-sm text-yellow-800">
                    <strong>Note:</strong> Your payment will be verified by the Accounts Section. You will receive a receipt once verified.
                  </p>
                </div>

                <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="px-4 sm:px-6 py-2.5 sm:py-3 border border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 text-sm sm:text-base"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-blue-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all text-sm sm:text-base"
                  >
                    {submitting ? 'Submitting...' : 'Submit Payment'}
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

export default FeesDashboard;
