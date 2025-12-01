import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { academicsService } from '../../services/apiService';
import EventCard from '../../components/common/EventCard';
import { toast } from 'react-toastify';
import { AssignmentIcon } from '../../components/common/Icons';

const Assignments = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const data = await academicsService.getEvents({ 
        eventType: 'ASSIGNMENT'
      });
      setEvents(data.events);
    } catch (error) {
      console.error('Failed to fetch assignments:', error);
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Link to="/dashboard" className="text-primary hover:text-primary-dark">
                  ← Back to Dashboard
                </Link>
              </div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <AssignmentIcon className="w-10 h-10 text-green-600" />
                Assignments
              </h1>
              <p className="text-slate-600 mt-2">
                {user?.userType === 'student'
                  ? `View all assignments for ${user?.department} - ${user?.semester?.replace('SEM_', 'Semester ')}`
                  : 'Manage assignment submissions'}
              </p>
            </div>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create?type=ASSIGNMENT"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                + Add Assignment
              </Link>
            )}
          </div>
        </div>

        {/* Events List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-green-600 mb-4 inline-block">
              <AssignmentIcon className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              No Assignments Pending
            </h3>
            <p className="text-slate-600 mb-6">
              There are no assignments at the moment
            </p>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create?type=ASSIGNMENT"
                className="inline-block px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Add First Assignment
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-600">
                Showing {events.length} assignment{events.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Assignments;
