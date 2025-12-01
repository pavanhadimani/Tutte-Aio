import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { nocService } from '../../services/apiService';

const NOCList = () => {
  const [nocRequests, setNocRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchNOCRequests();
  }, [filter]);

  const fetchNOCRequests = async () => {
    try {
      const data = await nocService.getNOCRequests({ status: filter });
      setNocRequests(data.nocRequests);
    } catch (error) {
      toast.error('Failed to fetch NOC requests');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'badge-pending',
      APPROVED: 'badge-approved',
      REJECTED: 'badge-rejected',
      CANCELLED: 'bg-slate-100 text-slate-800'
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

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My NOC Requests</h1>
            <p className="text-slate-600 mt-2">Manage your No Objection Certificate requests</p>
          </div>
          <Link
            to="/noc/create"
            className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
          >
            <span className="text-xl">+</span>
            New Request
          </Link>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setFilter('')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === '' 
                  ? 'bg-primary text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('PENDING')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'PENDING' 
                  ? 'bg-primary text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('APPROVED')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'APPROVED' 
                  ? 'bg-primary text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Approved
            </button>
            <button
              onClick={() => setFilter('REJECTED')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'REJECTED' 
                  ? 'bg-primary text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Rejected
            </button>
          </div>
        </div>

        {/* NOC List */}
        {nocRequests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No NOC Requests Found</h3>
            <p className="text-slate-600 mb-6">
              {filter ? 'No requests match your filter' : 'You haven\'t submitted any NOC requests yet'}
            </p>
            <Link
              to="/noc/create"
              className="inline-block px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
            >
              Create Your First Request
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {nocRequests.map((noc) => (
              <Link
                key={noc.id}
                to={`/noc/${noc.id}`}
                className="block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">
                      {nocTypeLabels[noc.nocType]}
                    </h3>
                    <p className="text-sm text-slate-600">
                      Submitted on {new Date(noc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(noc.overallStatus)}`}>
                    {noc.overallStatus}
                  </span>
                </div>

                <p className="text-slate-700 mb-4 line-clamp-2">{noc.reason}</p>

                {/* Approval Progress */}
                <div className="flex gap-2 flex-wrap">
                  {noc.approvals.map((approval) => (
                    <span
                      key={approval.id}
                      className={`px-2 py-1 rounded text-xs font-medium ${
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
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NOCList;
