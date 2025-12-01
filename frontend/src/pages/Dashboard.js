import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { nocService, academicsService } from '../services/apiService';
import EventCard from '../components/common/EventCard';
import { 
  InternalTestIcon, 
  PracticalIcon, 
  ExamIcon, 
  CalendarIcon, 
  DocumentIcon,
  ChartIcon,
  TimetableIcon,
  MoneyIcon,
  LibraryIcon,
  BookIcon,
  CheckIcon,
  StudentsIcon,
  GraduationCapIcon
} from '../components/common/Icons';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
    fetchUpcomingEvents();
  }, []);

  const fetchStatistics = async () => {
    try {
      const data = await nocService.getNOCStatistics();
      setStats(data.stats);
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUpcomingEvents = async () => {
    try {
      const data = await academicsService.getUpcomingEvents();
      setUpcomingEvents(data.events.slice(0, 3)); // Show only 3 events
    } catch (error) {
      console.error('Failed to fetch upcoming events:', error);
    } finally {
      setEventsLoading(false);
    }
  };

  const getModuleIcon = (iconName) => {
    const icons = {
      'noc': <DocumentIcon className="w-6 h-6" />,
      'attendance': <ChartIcon className="w-6 h-6" />,
      'grades': <InternalTestIcon className="w-6 h-6" />,
      'timetable': <TimetableIcon className="w-6 h-6" />,
      'fees': <MoneyIcon className="w-6 h-6" />,
      'library': <LibraryIcon className="w-6 h-6" />,
      'materials': <BookIcon className="w-6 h-6" />,
      'events': <CalendarIcon className="w-6 h-6" />,
      'approvals': <CheckIcon className="w-6 h-6" />,
      'students': <StudentsIcon className="w-6 h-6" />,
      'reports': <ChartIcon className="w-6 h-6" />,
    };
    return icons[iconName] || <DocumentIcon className="w-6 h-6" />;
  };

  const studentModules = [
    { name: 'NOC Requests', icon: 'noc', path: '/noc', color: 'bg-indigo-500', available: true },
    { name: 'Attendance', icon: 'attendance', path: '/attendance', color: 'bg-green-500', available: true },
    { name: 'Grades', icon: 'grades', path: '/grades', color: 'bg-purple-500', available: true },
    { name: 'Timetable', icon: 'timetable', path: '/timetable', color: 'bg-cyan-500', available: true },
    { name: 'Fees', icon: 'fees', path: '/fees', color: 'bg-yellow-500', available: true },
    { name: 'Documents', icon: 'documents', path: '/documents', color: 'bg-orange-500', available: true },
    { name: 'Library', icon: 'library', path: '/library', color: 'bg-pink-500', available: true },
    { name: 'Study Materials', icon: 'materials', path: '/materials', color: 'bg-teal-500', available: true },
  ];

  const staffModules = [
    { name: 'Academic Events', icon: 'events', path: '/academics/internal-tests', color: 'bg-blue-500', available: true },
    { name: 'Pending Approvals', icon: 'approvals', path: '/approvals', color: 'bg-indigo-500', available: true },
    { name: 'Study Materials', icon: 'materials', path: '/materials/upload', color: 'bg-teal-500', available: true },
    { name: 'Students', icon: 'students', path: '/students', color: 'bg-green-500', available: true },
    { name: 'Reports', icon: 'reports', path: '/reports', color: 'bg-purple-500', available: true },
  ];

  const modules = user?.userType === 'student' ? studentModules : staffModules;

  return (
    <div className="min-h-[calc(100vh-200px)] bg-slate-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2 sm:gap-3">
            Welcome back, {user?.name}! 
            <GraduationCapIcon className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            {user?.userType === 'student' 
              ? `${user?.department} | ${user?.semester?.replace('SEM_', 'Sem ')} | ${user?.usn}`
              : `${user?.designation || user?.role?.replace('_', ' ')} ${user?.department ? `| ${user?.department}` : ''}`}
          </p>
        </div>

        {/* Statistics Cards */}
        {user?.userType === 'student' && !loading && stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            {stats.map((stat) => (
              <div key={stat.overallStatus} className="bg-white rounded-lg shadow p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-slate-600">
                      {stat.overallStatus} NOCs
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
                      {stat._count}
                    </p>
                  </div>
                  <div className={`p-2 sm:p-3 rounded-full ${
                    stat.overallStatus === 'PENDING' ? 'bg-amber-100' :
                    stat.overallStatus === 'APPROVED' ? 'bg-emerald-100' :
                    'bg-red-100'
                  }`}>
                    {stat.overallStatus === 'PENDING' ? (
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : stat.overallStatus === 'APPROVED' ? (
                      <CheckIcon className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                    ) : (
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {user?.userType === 'staff' && !loading && stats && (
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 mb-6 sm:mb-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-slate-600">Pending Approvals</p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">{stats.pendingApprovals}</p>
              </div>
              <div className="p-2 sm:p-3 rounded-full bg-amber-100">
                <DocumentIcon className="w-6 h-6 sm:w-8 sm:h-8 text-amber-600" />
              </div>
            </div>
            <Link 
              to="/approvals" 
              className="mt-4 inline-block text-primary hover:text-primary-dark font-medium text-sm"
            >
              View All Approvals →
            </Link>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {modules.map((module) => (
              <Link
                key={module.name}
                to={module.path}
                className={`block bg-white rounded-lg shadow-sm hover:shadow-md active:scale-95 transition-all p-4 sm:p-6 border-l-4 ${
                  module.available ? 'border-primary' : 'border-slate-300 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 ${module.color} ${module.available ? '' : 'opacity-50'} rounded-lg flex items-center justify-center text-white shrink-0`}>
                    {getModuleIcon(module.icon)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 text-sm sm:text-base truncate">{module.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {module.available ? 'Click to open' : 'Coming Soon'}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming Academic Events */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Academic Events</h2>
          </div>
          
          {/* Event Type Quick Navigation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
            <Link
              to="/academics/internal-tests"
              className="p-4 sm:p-6 border-2 border-amber-200 bg-amber-50 rounded-lg hover:border-amber-400 hover:bg-amber-100 active:scale-95 transition-all text-center group"
            >
              <div className="text-amber-600 inline-block mb-2 group-hover:scale-110 transition-transform">
                <InternalTestIcon className="w-12 h-12 mx-auto" />
              </div>
              <p className="font-semibold text-slate-900 text-lg">Internal Tests</p>
              <p className="text-sm text-slate-600 mt-1">View test schedules</p>
            </Link>
            
            <Link
              to="/academics/practicals"
              className="p-6 border-2 border-blue-200 bg-blue-50 rounded-lg hover:border-blue-400 hover:bg-blue-100 transition-all text-center group"
            >
              <div className="text-blue-600 inline-block mb-2 group-hover:scale-110 transition-transform">
                <PracticalIcon className="w-12 h-12 mx-auto" />
              </div>
              <p className="font-semibold text-slate-900 text-lg">Lab Practicals</p>
              <p className="text-sm text-slate-600 mt-1">View lab schedules</p>
            </Link>
            
            <Link
              to="/academics/semester-exams"
              className="p-6 border-2 border-red-200 bg-red-50 rounded-lg hover:border-red-400 hover:bg-red-100 transition-all text-center group"
            >
              <div className="text-red-600 inline-block mb-2 group-hover:scale-110 transition-transform">
                <ExamIcon className="w-12 h-12 mx-auto" />
              </div>
              <p className="font-semibold text-slate-900 text-lg">Semester Exams</p>
              <p className="text-sm text-slate-600 mt-1">View exam schedules</p>
            </Link>
          </div>

          {/* Upcoming Events */}
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Upcoming This Week</h3>
          
          {eventsLoading ? (
            <div className="bg-white rounded-lg shadow-sm p-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <CalendarIcon className="w-16 h-16 mx-auto mb-2 text-slate-400" />
              <p className="text-slate-600">No upcoming events in the next 7 days</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>

        {/* System Status */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <CheckIcon className="w-6 h-6 text-emerald-600 mt-1" />
            <div>
              <h3 className="font-semibold text-emerald-900 mb-2">🎉 All Systems Operational!</h3>
              <p className="text-sm text-emerald-800">
                ✅ All modules are now fully functional:<br />
                • Authentication & User Management<br />
                • NOC System with Multi-Level Approvals<br />
                • Academic Events & Timetable<br />
                • Study Materials Hub<br />
                • Fee Management & Payment Tracking<br />
                • Document Vault with Secure Storage<br />
                • Attendance Tracking<br />
                • Grades & Results<br />
                • Library Management<br />
                • Student Management (Staff)<br />
                • Reports & Analytics (Staff)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
