import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { timetableService } from '../../services/apiService';

const TimetableManagePage = () => {
  const [subjects, setSubjects] = useState([]);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [showTimetableForm, setShowTimetableForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Subject form state
  const [subjectForm, setSubjectForm] = useState({
    code: '',
    name: '',
    faculty: '',
    category: 'CORE',
    credits: '0',
    department: 'CSE',
    semester: 'SEM_3',
    section: ''
  });

  // Timetable form state
  const [timetableForm, setTimetableForm] = useState({
    dayOfWeek: '1',
    startTime: '08:30',
    endTime: '09:20',
    subjectId: '',
    department: 'CSE',
    semester: 'SEM_3',
    section: '',
    room: '',
    slotNumber: '1',
    isBreak: false
  });

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      const data = await timetableService.getSubjects();
      setSubjects(data.data);
    } catch (error) {
      console.error('Load subjects error:', error);
      toast.error('Failed to load subjects');
    }
  };

  const handleSubjectSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await timetableService.createSubject(subjectForm);
      toast.success('Subject created successfully!');
      setShowSubjectForm(false);
      setSubjectForm({
        code: '',
        name: '',
        faculty: '',
        category: 'CORE',
        credits: '0',
        department: 'CSE',
        semester: 'SEM_3',
        section: ''
      });
      loadSubjects();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create subject');
    } finally {
      setLoading(false);
    }
  };

  const handleTimetableSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await timetableService.createTimetableEntry(timetableForm);
      toast.success('Timetable entry created successfully!');
      setShowTimetableForm(false);
      setTimetableForm({
        dayOfWeek: '1',
        startTime: '08:30',
        endTime: '09:20',
        subjectId: '',
        department: 'CSE',
        semester: 'SEM_3',
        section: '',
        slotNumber: '1',
        isBreak: false
      });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create timetable entry');
    } finally {
      setLoading(false);
    }
  };

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="min-h-screen bg-slate-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">⚙️ Timetable Management</h1>
          <p className="text-slate-600 mt-2">Create and manage subjects and timetable entries</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setShowSubjectForm(!showSubjectForm)}
            className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
          >
            {showSubjectForm ? 'Hide' : 'Add Subject'}
          </button>
          <button
            onClick={() => setShowTimetableForm(!showTimetableForm)}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors"
          >
            {showTimetableForm ? 'Hide' : 'Add Timetable Entry'}
          </button>
        </div>

        {/* Subject Form */}
        {showSubjectForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Create New Subject</h2>
            <form onSubmit={handleSubjectSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Subject Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                    placeholder="e.g., BCS301"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Subject Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={subjectForm.name}
                    onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                    placeholder="e.g., Operating Systems"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Faculty Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={subjectForm.faculty}
                    onChange={(e) => setSubjectForm({ ...subjectForm, faculty: e.target.value })}
                    placeholder="e.g., Prof. Pushpa"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Category
                  </label>
                  <select
                    value={subjectForm.category}
                    onChange={(e) => setSubjectForm({ ...subjectForm, category: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="CORE">CORE</option>
                    <option value="INTEGRATED">INTEGRATED</option>
                    <option value="ELECTIVE">ELECTIVE</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Credits
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={subjectForm.credits}
                    onChange={(e) => setSubjectForm({ ...subjectForm, credits: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Department *
                  </label>
                  <select
                    required
                    value={subjectForm.department}
                    onChange={(e) => setSubjectForm({ ...subjectForm, department: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="CSE">CSE</option>
                    <option value="ISE">ISE</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Semester *
                  </label>
                  <select
                    required
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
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
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Section
                  </label>
                  <input
                    type="text"
                    value={subjectForm.section}
                    onChange={(e) => setSubjectForm({ ...subjectForm, section: e.target.value.toUpperCase() })}
                    placeholder="e.g., C"
                    maxLength="5"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Subject'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSubjectForm(false)}
                  className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Timetable Entry Form */}
        {showTimetableForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Add Timetable Entry</h2>
            <form onSubmit={handleTimetableSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Day of Week *
                  </label>
                  <select
                    required
                    value={timetableForm.dayOfWeek}
                    onChange={(e) => setTimetableForm({ ...timetableForm, dayOfWeek: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {dayNames.map((day, index) => (
                      <option key={index + 1} value={index + 1}>{day}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Subject *
                  </label>
                  <select
                    required={!timetableForm.isBreak}
                    value={timetableForm.subjectId}
                    onChange={(e) => setTimetableForm({ ...timetableForm, subjectId: e.target.value })}
                    disabled={timetableForm.isBreak}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-slate-100"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.code} - {subject.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Start Time * (HH:mm)
                  </label>
                  <input
                    type="time"
                    required
                    value={timetableForm.startTime}
                    onChange={(e) => setTimetableForm({ ...timetableForm, startTime: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    End Time * (HH:mm)
                  </label>
                  <input
                    type="time"
                    required
                    value={timetableForm.endTime}
                    onChange={(e) => setTimetableForm({ ...timetableForm, endTime: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Department *
                  </label>
                  <select
                    required
                    value={timetableForm.department}
                    onChange={(e) => setTimetableForm({ ...timetableForm, department: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="CSE">CSE</option>
                    <option value="ISE">ISE</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Semester *
                  </label>
                  <select
                    required
                    value={timetableForm.semester}
                    onChange={(e) => setTimetableForm({ ...timetableForm, semester: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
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
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Section
                  </label>
                  <input
                    type="text"
                    value={timetableForm.section}
                    onChange={(e) => setTimetableForm({ ...timetableForm, section: e.target.value.toUpperCase() })}
                    placeholder="e.g., C"
                    maxLength="5"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Room
                  </label>
                  <input
                    type="text"
                    value={timetableForm.room}
                    onChange={(e) => setTimetableForm({ ...timetableForm, room: e.target.value })}
                    placeholder="e.g., IoT Lab, 56, LAB 2,3"
                    maxLength="50"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Slot Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={timetableForm.slotNumber}
                    onChange={(e) => setTimetableForm({ ...timetableForm, slotNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={timetableForm.isBreak}
                      onChange={(e) => setTimetableForm({ ...timetableForm, isBreak: e.target.checked })}
                      className="w-4 h-4 text-primary border-slate-300 rounded focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-slate-700">
                      This is a break (lunch/tea)
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Entry'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowTimetableForm(false)}
                  className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Subjects List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Subjects ({subjects.length})</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Code</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Faculty</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Room</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Dept</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Sem</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {subjects.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                      No subjects found. Create one above.
                    </td>
                  </tr>
                ) : (
                  subjects.map((subject) => (
                    <tr key={subject.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{subject.code}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{subject.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{subject.faculty}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{subject.room}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{subject.department}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{subject.semester}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimetableManagePage;
