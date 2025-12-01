import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { academicsService } from '../../services/apiService';
import EventCard from '../../components/common/EventCard';
import { toast } from 'react-toastify';
import { PracticalIcon } from '../../components/common/Icons';

const Practicals = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPracticals();
  }, []);

  const fetchPracticals = async () => {
    try {
      setLoading(true);
      const data = await academicsService.getEvents({ 
        eventType: 'PRACTICAL'
      });
      setEvents(data.events);
    } catch (error) {
      console.error('Failed to fetch practicals:', error);
      toast.error('Failed to load practicals');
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
                <PracticalIcon className="w-10 h-10 text-blue-600" />
                Lab Practicals
              </h1>
              <p className="text-slate-600 mt-2">
                {user?.userType === 'student'
                  ? `View all lab practicals for ${user?.department} - ${user?.semester?.replace('SEM_', 'Semester ')}`
                  : 'Manage lab practical schedules'}
              </p>
            </div>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create?type=PRACTICAL"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                + Schedule Practical
              </Link>
            )}
          </div>
        </div>

        {/* Events List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-blue-600 mb-4 inline-block">
              <PracticalIcon className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              No Lab Practicals Scheduled
            </h3>
            <p className="text-slate-600 mb-6">
              There are no lab practicals scheduled at the moment
            </p>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create?type=PRACTICAL"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Schedule First Practical
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-600">
                Showing {events.length} practical{events.length !== 1 ? 's' : ''}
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

export default Practicals;
