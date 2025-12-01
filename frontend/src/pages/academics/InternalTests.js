import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { academicsService } from '../../services/apiService';
import EventCard from '../../components/common/EventCard';
import { toast } from 'react-toastify';
import { InternalTestIcon } from '../../components/common/Icons';

const InternalTests = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInternalTests();
  }, []);

  const fetchInternalTests = async () => {
    try {
      setLoading(true);
      const data = await academicsService.getEvents({ 
        eventType: 'INTERNAL_TEST'
      });
      setEvents(data.events);
    } catch (error) {
      console.error('Failed to fetch internal tests:', error);
      toast.error('Failed to load internal tests');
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
                <InternalTestIcon className="w-10 h-10 text-amber-600" />
                Internal Tests
              </h1>
              <p className="text-slate-600 mt-2">
                {user?.userType === 'student'
                  ? `View all internal tests for ${user?.department} - ${user?.semester?.replace('SEM_', 'Semester ')}`
                  : 'Manage internal test schedules'}
              </p>
            </div>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create?type=INTERNAL_TEST"
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium"
              >
                + Schedule Test
              </Link>
            )}
          </div>
        </div>

        {/* Events List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-amber-600 mb-4 inline-block">
              <InternalTestIcon className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              No Internal Tests Scheduled
            </h3>
            <p className="text-slate-600 mb-6">
              There are no internal tests scheduled at the moment
            </p>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create?type=INTERNAL_TEST"
                className="inline-block px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium"
              >
                Schedule First Test
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-600">
                Showing {events.length} internal test{events.length !== 1 ? 's' : ''}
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

export default InternalTests;
