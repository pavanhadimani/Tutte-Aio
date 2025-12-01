import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { academicsService } from '../../services/apiService';
import { toast } from 'react-toastify';
import { getEventIcon, CalendarIcon, ClockIcon, LocationIcon, UserIcon, TrophyIcon } from '../../components/common/Icons';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const data = await academicsService.getEventById(id);
      setEvent(data.event);
    } catch (error) {
      console.error('Failed to fetch event:', error);
      toast.error('Failed to load event details');
      navigate('/academics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      setDeleting(true);
      await academicsService.deleteEvent(id);
      toast.success('Event deleted successfully');
      navigate('/academics');
    } catch (error) {
      console.error('Failed to delete event:', error);
      toast.error(error.response?.data?.message || 'Failed to delete event');
    } finally {
      setDeleting(false);
    }
  };

  const getEventTypeColor = (type) => {
    const colors = {
      INTERNAL_TEST: 'amber',
      PRACTICAL: 'blue',
      SEMESTER_EXAM: 'red',
      ASSIGNMENT: 'green',
      PROJECT_SUBMISSION: 'purple',
      VIVA: 'pink',
      WORKSHOP: 'indigo',
      OTHER: 'gray',
    };
    return colors[type] || 'gray';
  };

  const formatEventType = (type) => {
    return type
      .split('_')
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return null;
  }

  const color = getEventTypeColor(event.eventType);
  const isPast = new Date(event.scheduledAt) < new Date();

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <Link
            to="/dashboard"
            className="text-primary hover:text-primary-dark flex items-center gap-2"
          >
            ← Back to Dashboard
          </Link>
        </nav>

        {/* Event Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="text-slate-700">
                {getEventIcon(event.eventType, "w-10 h-10")}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    className={`px-3 py-1 bg-${color}-100 text-${color}-700 rounded-full text-sm font-medium`}
                  >
                    {formatEventType(event.eventType)}
                  </span>
                  {isPast && (
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium">
                      Completed
                    </span>
                  )}
                  {!isPast &&
                    new Date(event.scheduledAt) - new Date() <
                      3 * 24 * 60 * 60 * 1000 && (
                      <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium animate-pulse">
                        Upcoming Soon!
                      </span>
                    )}
                </div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  {event.title}
                </h1>
                <p className="text-lg text-slate-600">{event.subject}</p>
              </div>
            </div>

            {user?.userType === 'staff' && (
              <div className="flex gap-2 ml-4">
                <Link
                  to={`/academics/events/${id}/edit`}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Event Details */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">
            Event Details
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">
                Date & Time
              </h3>
              <p className="text-slate-900">{formatDate(event.scheduledAt)}</p>
              <p className="text-slate-900">
                {formatTime(event.scheduledAt)}
                {event.endTime && ` - ${formatTime(event.endTime)}`}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">Venue</h3>
              <p className="text-slate-900">{event.venue || 'TBD'}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">
                Duration
              </h3>
              <p className="text-slate-900">
                {event.duration ? `${event.duration} minutes` : 'N/A'}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">
                Maximum Marks
              </h3>
              <p className="text-slate-900">{event.maxMarks || 'N/A'}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">
                Department
              </h3>
              <p className="text-slate-900">{event.department}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">
                Semester
              </h3>
              <p className="text-slate-900">
                {event.semester.replace('SEM_', 'Semester ')}
              </p>
            </div>

            {event.section && (
              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-1">
                  Section
                </h3>
                <p className="text-slate-900">{event.section}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium text-slate-500 mb-1">
                Created By
              </h3>
              <p className="text-slate-900">
                {event.creator?.firstName} {event.creator?.lastName}
              </p>
              <p className="text-sm text-slate-600">
                {event.creator?.designation}
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        {event.description && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Description
            </h2>
            <p className="text-slate-700 whitespace-pre-wrap">
              {event.description}
            </p>
          </div>
        )}

        {/* Instructions */}
        {event.instructions && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Instructions
            </h2>
            <div className="prose max-w-none">
              <p className="text-slate-700 whitespace-pre-wrap">
                {event.instructions}
              </p>
            </div>
          </div>
        )}

        {/* Syllabus */}
        {event.syllabus && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Syllabus Coverage
            </h2>
            <div className="prose max-w-none">
              <p className="text-slate-700 whitespace-pre-wrap">
                {event.syllabus}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetail;
