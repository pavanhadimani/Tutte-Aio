import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const Reports = () => {
  const { user } = useAuth();
  const [selectedReport, setSelectedReport] = useState('');
  const [filters, setFilters] = useState({
    department: 'ALL',
    semester: 'ALL',
    academicYear: '2024-2025',
    startDate: '',
    endDate: ''
  });

  const reportTypes = [
    { id: 'attendance', name: 'Attendance Report', description: 'Student-wise attendance summary' },
    { id: 'grades', name: 'Grades Report', description: 'Subject-wise grade distribution' },
    { id: 'fees', name: 'Fee Collection Report', description: 'Fee payment status and pending amounts' },
    { id: 'noc', name: 'NOC Report', description: 'NOC requests and approval status' },
    { id: 'library', name: 'Library Report', description: 'Book issue/return statistics' },
    { id: 'materials', name: 'Study Materials Report', description: 'Material upload and download stats' },
    { id: 'documents', name: 'Documents Report', description: 'Document upload statistics' },
    { id: 'students', name: 'Student List Report', description: 'Complete student directory' }
  ];

  const departments = ['ALL', 'CSE', 'ECE', 'ME', 'CE', 'EEE'];
  const semesters = ['ALL', 'SEM_1', 'SEM_2', 'SEM_3', 'SEM_4', 'SEM_5', 'SEM_6', 'SEM_7', 'SEM_8'];

  const handleGenerateReport = () => {
    if (!selectedReport) {
      toast.error('Please select a report type');
      return;
    }

    toast.info('Generating report... This feature will export data to PDF/Excel');
    
    // In a real implementation, this would call an API to generate the report
    setTimeout(() => {
      toast.success('Report generated successfully!');
    }, 1500);
  };

  const getReportStats = () => {
    // Demo statistics
    return [
      { label: 'Total Students', value: '1,234', color: 'bg-blue-500' },
      { label: 'Total Staff', value: '89', color: 'bg-green-500' },
      { label: 'Active NOC Requests', value: '23', color: 'bg-yellow-500' },
      { label: 'Pending Fees', value: '₹12.5L', color: 'bg-red-500' },
      { label: 'Library Books Issued', value: '456', color: 'bg-purple-500' },
      { label: 'Study Materials', value: '234', color: 'bg-teal-500' }
    ];
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600 mt-2">Generate comprehensive reports and view analytics</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {getReportStats().map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-xs text-gray-600">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Report Selection */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Select Report Type</h2>
          
          <div className="space-y-3">
            {reportTypes.map(report => (
              <div
                key={report.id}
                onClick={() => setSelectedReport(report.id)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition ${
                  selectedReport === report.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center">
                  <input
                    type="radio"
                    checked={selectedReport === report.id}
                    onChange={() => setSelectedReport(report.id)}
                    className="mr-3"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{report.name}</p>
                    <p className="text-sm text-gray-600">{report.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Report Filters</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>
              <select
                value={filters.department}
                onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semester
              </label>
              <select
                value={filters.semester}
                onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {semesters.map(sem => (
                  <option key={sem} value={sem}>{sem.replace('SEM_', 'Semester ')}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Academic Year
              </label>
              <select
                value={filters.academicYear}
                onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="2024-2025">2024-2025</option>
                <option value="2023-2024">2023-2024</option>
                <option value="2022-2023">2022-2023</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={handleGenerateReport}
              className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold mt-6"
            >
              Generate Report
            </button>

            <div className="flex gap-2 mt-2">
              <button className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm">
                Export PDF
              </button>
              <button className="flex-1 bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700 text-sm">
                Export Excel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sample Chart Placeholder */}
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Analytics Dashboard</h2>
        <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-gray-500">Charts and graphs will appear here</p>
            <p className="text-sm text-gray-400 mt-1">Select a report and generate to view analytics</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
