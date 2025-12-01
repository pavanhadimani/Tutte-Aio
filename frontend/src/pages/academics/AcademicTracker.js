import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { academicsService } from '../../services/apiService';
import EventCard from '../../components/common/EventCard';
import { toast } from 'react-toastify';

const AcademicTracker = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    eventType: '',
    upcoming: 'true',
  });

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await academicsService.getEvents(filters);
      setEvents(data.events);
    } catch (error) {
      console.error('Failed to fetch events:', error);
      toast.error('Failed to load academic events');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      eventType: '',
      upcoming: 'true',
    });
  };

  const eventTypes = [
    { value: '', label: 'All Events' },
    { value: 'INTERNAL_TEST', label: 'Internal Tests' },
    { value: 'PRACTICAL', label: 'Practicals' },
    { value: 'SEMESTER_EXAM', label: 'Semester Exams' },
    { value: 'ASSIGNMENT', label: 'Assignments' },
    { value: 'PROJECT_SUBMISSION', label: 'Project Submissions' },
    { value: 'VIVA', label: 'Vivas' },
    { value: 'WORKSHOP', label: 'Workshops' },
    { value: 'OTHER', label: 'Other' },
  ];

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Academic Events</h1>
              <p className="text-slate-600 mt-2">
                {user?.userType === 'student'
                  ? `View your academic schedule for ${user?.department} - ${user?.semester?.replace(
                      'SEM_',
                      'Semester '
                    )}`
                  : 'Manage academic events and schedules'}
              </p>
            </div>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create"
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium"
              >
                + Create Event
              </Link>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Navigation</h2>
          
          {/* Event Type Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Link
              to="/academics/internal-tests"
              className="p-4 border-2 border-amber-200 bg-amber-50 rounded-lg hover:border-amber-400 hover:bg-amber-100 transition-all text-center group"
            >
              <span className="text-3xl block mb-2 group-hover:scale-110 transition-transform">📝</span>
              <p className="font-medium text-slate-900">Internal Tests</p>
            </Link>
            
            <Link
              to="/academics/practicals"
              className="p-4 border-2 border-blue-200 bg-blue-50 rounded-lg hover:border-blue-400 hover:bg-blue-100 transition-all text-center group"
            >
              <span className="text-3xl block mb-2 group-hover:scale-110 transition-transform">🔬</span>
              <p className="font-medium text-slate-900">Lab Practicals</p>
            </Link>
            
            <Link
              to="/academics/semester-exams"
              className="p-4 border-2 border-red-200 bg-red-50 rounded-lg hover:border-red-400 hover:bg-red-100 transition-all text-center group"
            >
              <span className="text-3xl block mb-2 group-hover:scale-110 transition-transform">📚</span>
              <p className="font-medium text-slate-900">Semester Exams</p>
            </Link>
            
            <Link
              to="/academics/assignments"
              className="p-4 border-2 border-green-200 bg-green-50 rounded-lg hover:border-green-400 hover:bg-green-100 transition-all text-center group"
            >
              <span className="text-3xl block mb-2 group-hover:scale-110 transition-transform">📋</span>
              <p className="font-medium text-slate-900">Assignments</p>
            </Link>
          </div>

          {/* Filters */}
          <h3 className="text-sm font-medium text-slate-700 mb-3">Filter All Events</h3>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Event Type
              </label>
              <select
                value={filters.eventType}
                onChange={(e) => handleFilterChange('eventType', e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {eventTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Time Period
              </label>
              <select
                value={filters.upcoming}
                onChange={(e) => handleFilterChange('upcoming', e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="true">Upcoming Only</option>
                <option value="">All Events</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Events List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <span className="text-6xl mb-4 block">📅</span>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              No Events Found
            </h3>
            <p className="text-slate-600 mb-6">
              {filters.eventType || filters.upcoming === 'true'
                ? 'Try adjusting your filters to see more events'
                : 'No academic events have been scheduled yet'}
            </p>
            {user?.userType === 'staff' && (
              <Link
                to="/academics/events/create"
                className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium"
              >
                Create First Event
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-600">
                Showing {events.length} event{events.length !== 1 ? 's' : ''}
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

export default AcademicTracker;
