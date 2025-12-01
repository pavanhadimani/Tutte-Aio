import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { nocService } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';

const NOCDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [nocRequest, setNocRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNOCDetail();
  }, [id]);

  const fetchNOCDetail = async () => {
    try {
      const data = await nocService.getNOCRequestById(id);
      setNocRequest(data.nocRequest);
    } catch (error) {
      toast.error('Failed to fetch NOC details');
      navigate('/noc');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'badge-pending',
      APPROVED: 'badge-approved',
      REJECTED: 'badge-rejected'
    };
    return styles[status] || 'bg-slate-100 text-slate-800';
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

  if (!nocRequest) {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/noc')}
          className="mb-6 text-slate-600 hover:text-slate-900 flex items-center gap-2"
        >
          ← Back to NOC Requests
        </button>

        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                {nocTypeLabels[nocRequest.nocType]}
              </h1>
              <p className="text-slate-600">
                Request ID: {nocRequest.id.slice(0, 8)}...
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusBadge(nocRequest.overallStatus)}`}>
              {nocRequest.overallStatus}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Student Name</label>
              <p className="text-lg text-slate-900">{nocRequest.student.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">USN</label>
              <p className="text-lg text-slate-900">{nocRequest.student.usn}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Department</label>
              <p className="text-lg text-slate-900">{nocRequest.student.department}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Submitted On</label>
              <p className="text-lg text-slate-900">
                {new Date(nocRequest.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-600 mb-2">Reason</label>
            <p className="text-slate-900 bg-slate-50 rounded-lg p-4">
              {nocRequest.reason}
            </p>
          </div>

          {nocRequest.additionalDetails && (
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Additional Details</label>
              <p className="text-slate-900 bg-slate-50 rounded-lg p-4">
                {nocRequest.additionalDetails}
              </p>
            </div>
          )}
        </div>

        {/* Approval Timeline */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Approval Status</h2>
          <div className="space-y-4">
            {nocRequest.approvals.map((approval, index) => (
              <div
                key={approval.id}
                className={`border-l-4 pl-6 py-4 ${
                  approval.status === 'APPROVED'
                    ? 'border-emerald-500 bg-emerald-50'
                    : approval.status === 'REJECTED'
                    ? 'border-red-500 bg-red-50'
                    : 'border-slate-300 bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-slate-900">
                    {approval.approverRole.replace('_', ' ')}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(approval.status)}`}>
                    {approval.status}
                  </span>
                </div>

                {approval.status !== 'PENDING' && (
                  <>
                    <p className="text-sm text-slate-600 mb-2">
                      {approval.status === 'APPROVED' ? 'Approved' : 'Rejected'} on{' '}
                      {new Date(approval.approvedAt || approval.rejectedAt).toLocaleDateString()}
                    </p>
                    {approval.remarks && (
                      <p className="text-sm text-slate-700 italic">
                        Remarks: {approval.remarks}
                      </p>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Download NOC */}
        {nocRequest.overallStatus === 'APPROVED' && nocRequest.finalNOCPath && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
            <div className="text-4xl mb-3">✅</div>
            <h3 className="text-lg font-semibold text-emerald-900 mb-2">
              Your NOC has been approved!
            </h3>
            <p className="text-emerald-800 mb-4">
              Download your No Objection Certificate below
            </p>
            <a
              href={`${process.env.REACT_APP_API_URL?.replace('/api', '')}${nocRequest.finalNOCPath}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors"
            >
              📄 Download NOC Certificate
            </a>
          </div>
        )}

        {nocRequest.overallStatus === 'REJECTED' && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <div className="text-4xl mb-3">❌</div>
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              Your NOC request was rejected
            </h3>
            <p className="text-red-800 mb-4">
              Please contact the concerned department for more information
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NOCDetail;
