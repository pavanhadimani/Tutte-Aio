import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { timetableService } from '../../services/apiService';
import './Timetable.css';

const TimetablePage = () => {
  const { user } = useAuth();
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [editingEntry, setEditingEntry] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [filters, setFilters] = useState({
    department: user?.department || 'CSE',
    semester: user?.semester || 'SEM_3',
    section: user?.section || 'A'
  });

  const daysOfWeek = [
    { name: 'Monday', value: 1, emoji: '📅' },
    { name: 'Tuesday', value: 2, emoji: '📆' },
    { name: 'Wednesday', value: 3, emoji: '📅' },
    { name: 'Thursday', value: 4, emoji: '📆' },
    { name: 'Friday', value: 5, emoji: '📅' },
    { name: 'Saturday', value: 6, emoji: '📆' }
  ];

  // Load timetable on mount and when filters change
  useEffect(() => {
    // Only load if all required filters are set
    if (filters.department && filters.semester && filters.section) {
      loadTimetable();
      if (canEdit) {
        loadSubjects();
      }
    }
  }, [filters]);

  const loadSubjects = async () => {
    try {
      const data = await timetableService.getSubjects();
      setSubjects(data.data || []);
    } catch (error) {
      console.error('Load subjects error:', error);
    }
  };

  const loadTimetable = async () => {
    try {
      setLoading(true);
      console.log('Loading timetable with filters:', filters);
      const data = await timetableService.getTimetable(filters);
      console.log('Timetable API Response:', data);
      console.log('Total events received:', data.data?.length);
      console.log('First event sample:', data.data?.[0]);
      // Store all events
      setAllEvents(data.data || []);
    } catch (error) {
      console.error('Load timetable error:', error);
      toast.error('Failed to load timetable');
      setAllEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (!window.confirm('Are you sure you want to delete this timetable entry?')) {
      return;
    }

    try {
      await timetableService.deleteTimetableEntry(entryId);
      toast.success('Timetable entry deleted successfully');
      loadTimetable(); // Reload the timetable
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete entry');
    }
  };

  const handleEditEntry = (entry) => {
    setEditingEntry({
      id: entry.extendedProps?.id,
      dayOfWeek: daysOfWeek[currentDayIndex].value,
      startTime: entry.originalStartTime,
      endTime: entry.originalEndTime,
      subjectId: entry.extendedProps?.subjectId || '',
      room: entry.extendedProps?.room || '',
      isBreak: entry.title?.toLowerCase().includes('break') || false
    });
    setShowAddForm(false);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await timetableService.updateTimetableEntry(editingEntry.id, {
        dayOfWeek: editingEntry.dayOfWeek,
        startTime: editingEntry.startTime,
        endTime: editingEntry.endTime,
        subjectId: editingEntry.subjectId ? parseInt(editingEntry.subjectId) : null,
        room: editingEntry.room
      });
      toast.success('Timetable entry updated successfully');
      setEditingEntry(null);
      loadTimetable();
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update entry');
    }
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    try {
      await timetableService.createTimetableEntry({
        dayOfWeek: daysOfWeek[currentDayIndex].value,
        startTime: editingEntry.startTime,
        endTime: editingEntry.endTime,
        subjectId: editingEntry.subjectId ? parseInt(editingEntry.subjectId) : null,
        department: filters.department,
        semester: filters.semester,
        section: filters.section,
        room: editingEntry.room,
        isBreak: editingEntry.isBreak
      });
      toast.success('Timetable entry added successfully');
      setShowAddForm(false);
      setEditingEntry(null);
      loadTimetable();
    } catch (error) {
      console.error('Add error:', error);
      toast.error('Failed to add entry');
    }
  };

  const handleCancelEdit = () => {
    setEditingEntry(null);
    setShowAddForm(false);
  };

  const handleShowAddForm = () => {
    setEditingEntry({
      startTime: '09:00',
      endTime: '10:00',
      subjectId: '',
      room: '',
      isBreak: false
    });
    setShowAddForm(true);
  };

  // Check if user has edit permissions (HOD or ADMIN)
  const canEdit = user?.role === 'HOD' || user?.role === 'ADMIN';

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handlePrevDay = () => {
    setCurrentDayIndex(prev => (prev > 0 ? prev - 1 : daysOfWeek.length - 1));
  };

  const handleNextDay = () => {
    setCurrentDayIndex(prev => (prev < daysOfWeek.length - 1 ? prev + 1 : 0));
  };

  const getCurrentDayEvents = () => {
    const currentDay = daysOfWeek[currentDayIndex];
    
    // Filter events for current day and section, then sort by start time
    const dayEvents = allEvents
      .filter(event => {
        // The API returns events with dayOfWeek in extendedProps
        const eventDayOfWeek = event.extendedProps?.dayOfWeek;
        const eventSection = event.extendedProps?.section;
        const matchesDay = eventDayOfWeek === currentDay.value;
        const matchesSection = !filters.section || eventSection === filters.section;
        
        console.log('Event check:', {
          dayOfWeek: eventDayOfWeek,
          section: eventSection,
          currentDay: currentDay.value,
          filterSection: filters.section,
          matchesDay,
          matchesSection
        });
        
        return matchesDay && matchesSection;
      })
      .map(event => {
        // Convert time strings (HH:mm format) to display format
        const formatTime = (timeStr) => {
          if (!timeStr) return 'N/A';
          const [hours, minutes] = timeStr.split(':');
          const hour = parseInt(hours);
          const period = hour >= 12 ? 'PM' : 'AM';
          const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
          return `${displayHour}:${minutes} ${period}`;
        };

        const calculateDuration = (startStr, endStr) => {
          if (!startStr || !endStr) return 'N/A';
          const [startH, startM] = startStr.split(':').map(Number);
          const [endH, endM] = endStr.split(':').map(Number);
          const startMinutes = startH * 60 + startM;
          const endMinutes = endH * 60 + endM;
          return `${endMinutes - startMinutes} min`;
        };
        
        return {
          ...event,
          startTime: formatTime(event.startTime),
          endTime: formatTime(event.endTime),
          duration: calculateDuration(event.startTime, event.endTime),
          originalStartTime: event.startTime // Keep for sorting
        };
      })
      .sort((a, b) => {
        // Sort by original time string (HH:mm format)
        return (a.originalStartTime || '').localeCompare(b.originalStartTime || '');
      });

    return dayEvents;
  };

  const currentDayEvents = getCurrentDayEvents();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-4 sm:py-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-4 sm:mb-6 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 flex items-center justify-center gap-3">
            <span className="text-4xl sm:text-5xl">📝</span>
            <span>My Timetable</span>
          </h1>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">View your daily class schedule</p>
          
          {/* Manage Timetable Button for HOD/ADMIN */}
          {canEdit && (
            <div className="mt-4">
              <Link
                to="/timetable/manage"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Manage Timetable
              </Link>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-5 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🎯</span>
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Select Your Class</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                value={filters.department}
                onChange={(e) => handleFilterChange('department', e.target.value)}
                className={`w-full px-3 py-2.5 text-sm border-2 rounded-xl focus:ring-2 focus:ring-primary transition-all bg-white font-medium ${
                  filters.department ? 'border-green-300 bg-green-50' : 'border-slate-200'
                }`}
              >
                <option value="">Select Department</option>
                <option value="CSE">Computer Science (CSE)</option>
                <option value="ISE">Information Science (ISE)</option>
                <option value="ECE">Electronics (ECE)</option>
                <option value="EEE">Electrical (EEE)</option>
                <option value="MECH">Mechanical (MECH)</option>
                <option value="CIVIL">Civil</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Semester <span className="text-red-500">*</span>
              </label>
              <select
                value={filters.semester}
                onChange={(e) => handleFilterChange('semester', e.target.value)}
                className={`w-full px-3 py-2.5 text-sm border-2 rounded-xl focus:ring-2 focus:ring-primary transition-all bg-white font-medium ${
                  filters.semester ? 'border-green-300 bg-green-50' : 'border-slate-200'
                }`}
              >
                <option value="">Select Semester</option>
                <option value="SEM_1">Semester 1</option>
                <option value="SEM_2">Semester 2</option>
                <option value="SEM_3">Semester 3</option>
                <option value="SEM_4">Semester 4</option>
                <option value="SEM_5">Semester 5</option>
                <option value="SEM_6">Semester 6</option>
                <option value="SEM_7">Semester 7</option>
                <option value="SEM_8">Semester 8</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Section <span className="text-red-500">*</span>
              </label>
              <select
                value={filters.section}
                onChange={(e) => handleFilterChange('section', e.target.value)}
                className={`w-full px-3 py-2.5 text-sm border-2 rounded-xl focus:ring-2 focus:ring-primary transition-all bg-white font-medium ${
                  filters.section ? 'border-green-300 bg-green-50' : 'border-slate-200'
                }`}
              >
                <option value="">Select Section</option>
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
                <option value="D">Section D</option>
                <option value="E">Section E</option>
              </select>
            </div>
          </div>
          
          {/* Filter Status */}
          {filters.department && filters.semester && filters.section && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2">
              <span className="text-lg">✅</span>
              <p className="text-sm text-green-800 font-medium">
                Showing timetable for <strong>{filters.department}</strong> - <strong>{filters.semester}</strong> - <strong>Section {filters.section}</strong>
              </p>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mb-4"></div>
            <p className="text-slate-600 font-medium text-lg">Loading timetable...</p>
          </div>
        ) : !filters.department || !filters.semester || !filters.section ? (
          <div className="text-center py-20 px-4">
            <div className="text-7xl mb-4">👆</div>
            <p className="text-slate-700 text-xl font-bold mb-2">Select Your Filters</p>
            <p className="text-slate-500">
              Please select department, semester, and section above to view your timetable
            </p>
          </div>
        ) : allEvents.length === 0 ? (
          <div className="text-center py-20 px-4">
            <div className="text-7xl mb-4">📋</div>
            <p className="text-slate-700 text-xl font-bold mb-2">No timetable available</p>
            <p className="text-slate-500">
              No classes found for {filters.department} - {filters.semester} - Section {filters.section}
            </p>
          </div>
        ) : (
          <>
            {/* Day Navigation */}
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
              <div className="flex items-center justify-between gap-4">
                {/* Previous Button */}
                <button
                  onClick={handlePrevDay}
                  className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl hover:shadow-lg active:scale-95 transition-all"
                  aria-label="Previous day"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                {/* Current Day Display */}
                <div className="flex-1 text-center">
                  <div className="text-4xl sm:text-5xl mb-2">{daysOfWeek[currentDayIndex].emoji}</div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
                    {daysOfWeek[currentDayIndex].name}
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base font-medium">
                    {currentDayEvents.length} {currentDayEvents.length === 1 ? 'class' : 'classes'} today
                  </p>
                </div>

                {/* Next Button */}
                <button
                  onClick={handleNextDay}
                  className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl hover:shadow-lg active:scale-95 transition-all"
                  aria-label="Next day"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Classes Cards */}
            {currentDayEvents.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <p className="text-xl font-bold text-slate-700 mb-2">No classes today!</p>
                <p className="text-slate-500">Enjoy your free day</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {currentDayEvents.map((event, index) => {
                  const props = event.extendedProps || {};
                  const isBreak = event.title?.toLowerCase().includes('break');
                  const isEditing = editingEntry && editingEntry.id === props.id;
                  
                  return (
                    <div
                      key={index}
                      className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl ${
                        isBreak ? 'opacity-60' : ''
                      } ${isEditing ? 'ring-2 ring-primary' : ''}`}
                    >
                      {isEditing ? (
                        // Edit Form
                        <form onSubmit={handleSaveEdit} className="p-6">
                          <h3 className="text-lg font-bold text-slate-900 mb-4">Edit Timetable Entry</h3>
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                              <input
                                type="time"
                                value={editingEntry.startTime}
                                onChange={(e) => setEditingEntry({...editingEntry, startTime: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                              <input
                                type="time"
                                value={editingEntry.endTime}
                                onChange={(e) => setEditingEntry({...editingEntry, endTime: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                                required
                              />
                            </div>
                            <div className="col-span-2">
                              <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                              <select
                                value={editingEntry.subjectId}
                                onChange={(e) => setEditingEntry({...editingEntry, subjectId: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                              >
                                <option value="">Select Subject</option>
                                {subjects
                                  .filter(s => s.department === filters.department && s.semester === filters.semester)
                                  .map(subject => (
                                    <option key={subject.id} value={subject.id}>
                                      {subject.code} - {subject.name}
                                    </option>
                                  ))}
                              </select>
                            </div>
                            <div className="col-span-2">
                              <label className="block text-sm font-medium text-slate-700 mb-1">Room</label>
                              <input
                                type="text"
                                value={editingEntry.room}
                                onChange={(e) => setEditingEntry({...editingEntry, room: e.target.value})}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                                placeholder="e.g., Room 301"
                              />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                            >
                              Save Changes
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex">
                        {/* Time Sidebar */}
                        <div className={`w-24 sm:w-28 flex-shrink-0 ${
                          isBreak 
                            ? 'bg-gradient-to-b from-slate-400 to-slate-500' 
                            : 'bg-gradient-to-b from-primary to-primary-dark'
                        } text-white p-4 flex flex-col items-center justify-center`}>
                          <div className="text-xs sm:text-sm font-semibold opacity-90 mb-1">START</div>
                          <div className="text-lg sm:text-xl font-bold mb-2">{event.startTime}</div>
                          <div className="w-8 border-t-2 border-white opacity-50 mb-2"></div>
                          <div className="text-xs sm:text-sm font-semibold opacity-90 mb-1">END</div>
                          <div className="text-lg sm:text-xl font-bold">{event.endTime}</div>
                          <div className="mt-3 text-xs opacity-75">{event.duration}</div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-4 sm:p-6">
                          {isBreak ? (
                            <div>
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h3 className="text-xl sm:text-2xl font-bold text-slate-700 mb-2">
                                    ☕ Break Time
                                  </h3>
                                  <p className="text-slate-500">Take a rest!</p>
                                </div>
                                
                                {/* Delete Button for HOD/ADMIN */}
                                {canEdit && props.id && (
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => handleEditEntry(event)}
                                      className="flex-shrink-0 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                      title="Edit entry"
                                    >
                                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                      </svg>
                                    </button>
                                    <button
                                      onClick={() => handleDeleteEntry(props.id)}
                                      className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                      title="Delete entry"
                                    >
                                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                      </svg>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1 leading-tight break-words">
                                    {props.subjectName || event.title}
                                  </h3>
                                  <p className="text-sm sm:text-base text-primary font-semibold">
                                    {props.subjectCode}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-primary bg-opacity-10 rounded-xl flex items-center justify-center">
                                    <span className="text-2xl sm:text-3xl">📖</span>
                                  </div>
                                  
                                  {/* Edit and Delete Buttons for HOD/ADMIN */}
                                  {canEdit && props.id && (
                                    <div className="flex gap-1">
                                      <button
                                        onClick={() => handleEditEntry(event)}
                                        className="flex-shrink-0 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Edit entry"
                                      >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                      </button>
                                      <button
                                        onClick={() => handleDeleteEntry(props.id)}
                                        className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete entry"
                                      >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-2">
                                {/* Faculty */}
                                <div className="flex items-center gap-3 text-slate-700">
                                  <svg className="w-5 h-5 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                  <span className="font-medium text-sm sm:text-base">{props.faculty}</span>
                                </div>

                                {/* Room */}
                                <div className="flex items-center gap-3 text-slate-700">
                                  <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                  </svg>
                                  <span className="font-medium text-sm sm:text-base">Room: {props.room || 'TBA'}</span>
                                </div>

                                {/* Credits & Category */}
                                <div className="flex flex-wrap gap-2 mt-3">
                                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs sm:text-sm font-semibold">
                                    {props.credits} Credits
                                  </span>
                                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs sm:text-sm font-semibold">
                                    {props.category}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add Class Button for HOD/ADMIN */}
            {canEdit && !showAddForm && (
              <div className="mt-6">
                <button
                  onClick={handleShowAddForm}
                  className="w-full py-4 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl font-bold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-3"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add New Class
                </button>
              </div>
            )}

            {/* Add Class Form */}
            {showAddForm && canEdit && (
              <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Add New Class to {daysOfWeek[currentDayIndex].name}</h3>
                <form onSubmit={handleAddEntry}>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Start Time <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="time"
                        value={editingEntry?.startTime || ''}
                        onChange={(e) => setEditingEntry({...editingEntry, startTime: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        End Time <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="time"
                        value={editingEntry?.endTime || ''}
                        onChange={(e) => setEditingEntry({...editingEntry, endTime: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                        required
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Is this a break?
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={editingEntry?.isBreak || false}
                          onChange={(e) => setEditingEntry({...editingEntry, isBreak: e.target.checked, subjectId: e.target.checked ? '' : editingEntry.subjectId})}
                          className="w-4 h-4 text-primary border-slate-300 rounded focus:ring-primary"
                        />
                        <span className="text-sm text-slate-700">Mark as break time</span>
                      </label>
                    </div>
                    {!editingEntry?.isBreak && (
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Subject <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={editingEntry?.subjectId || ''}
                          onChange={(e) => setEditingEntry({...editingEntry, subjectId: e.target.value})}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                          required={!editingEntry?.isBreak}
                        >
                          <option value="">Select Subject</option>
                          {subjects
                            .filter(s => s.department === filters.department && s.semester === filters.semester)
                            .map(subject => (
                              <option key={subject.id} value={subject.id}>
                                {subject.code} - {subject.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Room
                      </label>
                      <input
                        type="text"
                        value={editingEntry?.room || ''}
                        onChange={(e) => setEditingEntry({...editingEntry, room: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary"
                        placeholder="e.g., Room 301, Lab 2, etc."
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-semibold"
                    >
                      Add Class
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="flex-1 px-4 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Quick Day Selector */}
            <div className="mt-6 bg-white rounded-2xl shadow-lg p-4">
              <p className="text-sm font-semibold text-slate-600 mb-3 text-center">Quick Jump</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {daysOfWeek.map((day, index) => (
                  <button
                    key={day.value}
                    onClick={() => setCurrentDayIndex(index)}
                    className={`p-3 rounded-xl font-medium text-sm transition-all ${
                      currentDayIndex === index
                        ? 'bg-gradient-to-r from-primary to-primary-dark text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <div className="text-lg mb-1">{day.emoji}</div>
                    <div className="text-xs">{day.name.slice(0, 3)}</div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default TimetablePage;
