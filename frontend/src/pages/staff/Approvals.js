import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { nocService } from '../../services/apiService';

const Approvals = () => {
  const [nocRequests, setNocRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      const data = await nocService.getNOCRequests();
      setNocRequests(data.nocRequests);
    } catch (error) {
      toast.error('Failed to fetch pending approvals');
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (nocId, status, remarks = '') => {
    setProcessingId(nocId);
    try {
      await nocService.processNOCApproval(nocId, status, remarks);
      toast.success(`NOC request ${status.toLowerCase()} successfully!`);
      fetchPendingApprovals();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to process approval');
    } finally {
      setProcessingId(null);
    }
  };

  const nocTypeLabels = {
    TRANSFER_CERTIFICATE: 'Transfer Certificate',
    COURSE_COMPLETION: 'Course Completion',
    INTERNSHIP: 'Internship',
    SCHOLARSHIP: 'Scholarship',
    EXAM_HALL_TICKET: 'Exam Hall Ticket',
    LIBRARY_CLEARANCE: 'Library Clearance',
    FEE_CLEARANCE: 'Fee Clearance',
    OTHER: 'Other'
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Pending Approvals</h1>
          <p className="text-slate-600 mt-2">Review and approve NOC requests</p>
        </div>

        {nocRequests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">All Caught Up!</h3>
            <p className="text-slate-600">
              There are no pending NOC requests requiring your approval at this time.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {nocRequests.map((noc) => (
              <div key={noc.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">
                        {nocTypeLabels[noc.nocType]}
                      </h3>
                      <p className="text-sm text-slate-600">
                        Request ID: {noc.id.slice(0, 8)}... • Submitted on{' '}
                        {new Date(noc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Link
                      to={`/noc/${noc.id}`}
                      className="text-primary hover:text-primary-dark text-sm font-medium"
                    >
                      View Full Details →
                    </Link>
                  </div>

                  {/* Student Info */}
                  <div className="grid md:grid-cols-3 gap-4 mb-6 bg-slate-50 rounded-lg p-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Student Name
                      </label>
                      <p className="font-medium text-slate-900">{noc.student.name}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">USN</label>
                      <p className="font-medium text-slate-900">{noc.student.usn}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Department
                      </label>
                      <p className="font-medium text-slate-900">{noc.student.department}</p>
                    </div>
                  </div>

                  {/* Reason */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-slate-600 mb-2">Reason</label>
                    <p className="text-slate-900 bg-slate-50 rounded-lg p-4">
                      {noc.reason}
                    </p>
                  </div>

                  {noc.additionalDetails && (
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-600 mb-2">
                        Additional Details
                      </label>
                      <p className="text-slate-900 bg-slate-50 rounded-lg p-4">
                        {noc.additionalDetails}
                      </p>
                    </div>
                  )}

                  {/* Approval Status */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-slate-600 mb-3">
                      Approval Progress
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {noc.approvals.map((approval) => (
                        <span
                          key={approval.id}
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            approval.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : approval.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {approval.approverRole.replace('_', ' ')}: {approval.status}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        const remarks = prompt('Add remarks (optional):');
                        if (remarks !== null) {
                          handleApproval(noc.id, 'APPROVED', remarks);
                        }
                      }}
                      disabled={processingId === noc.id}
                      className="flex-1 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processingId === noc.id ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="spinner border-2 border-white border-t-transparent w-5 h-5"></div>
                          Processing...
                        </span>
                      ) : (
                        '✓ Approve'
                      )}
                    </button>
                    <button
                      onClick={() => {
                        const remarks = prompt('Reason for rejection (required):');
                        if (remarks && remarks.trim()) {
                          handleApproval(noc.id, 'REJECTED', remarks);
                        } else if (remarks !== null) {
                          toast.error('Remarks are required for rejection');
                        }
                      }}
                      disabled={processingId === noc.id}
                      className="flex-1 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ✗ Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Approvals;
