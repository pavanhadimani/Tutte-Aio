import React from 'react';
import { Link } from 'react-router-dom';
import { getEventIcon, CalendarIcon, ClockIcon, LocationIcon, TrophyIcon, AlertIcon } from './Icons';

const EventCard = ({ event }) => {
  const getEventTypeColor = (type) => {
    const colors = {
      INTERNAL_TEST: 'bg-amber-100 text-amber-800 border-amber-300',
      PRACTICAL: 'bg-blue-100 text-blue-800 border-blue-300',
      SEMESTER_EXAM: 'bg-red-100 text-red-800 border-red-300',
      ASSIGNMENT: 'bg-green-100 text-green-800 border-green-300',
      PROJECT_SUBMISSION: 'bg-purple-100 text-purple-800 border-purple-300',
      VIVA: 'bg-pink-100 text-pink-800 border-pink-300',
      WORKSHOP: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      OTHER: 'bg-gray-100 text-gray-800 border-gray-300',
    };
    return colors[type] || colors.OTHER;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isUpcoming = () => {
    return new Date(event.scheduledAt) > new Date();
  };

  const isPast = () => {
    return new Date(event.scheduledAt) < new Date();
  };

  return (
    <Link
      to={`/academics/events/${event.id}`}
      className={`block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 border-l-4 ${
        isPast() ? 'opacity-60' : ''
      } ${
        event.eventType === 'SEMESTER_EXAM'
          ? 'border-red-500'
          : event.eventType === 'INTERNAL_TEST'
          ? 'border-amber-500'
          : 'border-blue-500'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="text-slate-700">
            {getEventIcon(event.eventType, "w-6 h-6")}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 text-lg">{event.title}</h3>
            {event.subject && (
              <p className="text-sm text-slate-600">{event.subject}</p>
            )}
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium border ${getEventTypeColor(
            event.eventType
          )}`}
        >
          {event.eventType.replace(/_/g, ' ')}
        </span>
      </div>

      {event.description && (
        <p className="text-sm text-slate-600 mb-3 line-clamp-2">{event.description}</p>
      )}

      <div className="flex flex-wrap gap-4 text-sm text-slate-600">
        <div className="flex items-center gap-1">
          <CalendarIcon className="w-4 h-4" />
          <span className="font-medium">{formatDate(event.scheduledAt)}</span>
        </div>
        <div className="flex items-center gap-1">
          <ClockIcon className="w-4 h-4" />
          <span>{formatTime(event.scheduledAt)}</span>
        </div>
        {event.venue && (
          <div className="flex items-center gap-1">
            <LocationIcon className="w-4 h-4" />
            <span>{event.venue}</span>
          </div>
        )}
        {event.duration && (
          <div className="flex items-center gap-1">
            <ClockIcon className="w-4 h-4" />
            <span>{event.duration} mins</span>
          </div>
        )}
        {event.maxMarks && (
          <div className="flex items-center gap-1">
            <TrophyIcon className="w-4 h-4" />
            <span>{event.maxMarks} marks</span>
          </div>
        )}
      </div>

      {event.section && (
        <div className="mt-2">
          <span className="inline-block px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">
            Section {event.section}
          </span>
        </div>
      )}

      {isPast() && (
        <div className="mt-2">
          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
            Completed
          </span>
        </div>
      )}

      {isUpcoming() && new Date(event.scheduledAt) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) && (
        <div className="mt-2">
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs animate-pulse">
            <AlertIcon className="w-3 h-3" />
            Upcoming Soon!
          </span>
        </div>
      )}
    </Link>
  );
};

export default EventCard;
