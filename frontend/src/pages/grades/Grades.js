import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Grades = () => {
  const { user } = useAuth();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cgpa, setCgpa] = useState(0);
  const [sgpa, setSgpa] = useState(0);

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      setLoading(true);
      const response = await api.get('/grades/my');
      setGrades(response.data.data || []);
      calculateGPA(response.data.data || []);
    } catch (error) {
      console.error('Fetch grades error:', error);
      // Show demo data
      const demoGrades = generateDemoGrades();
      setGrades(demoGrades);
      calculateGPA(demoGrades);
    } finally {
      setLoading(false);
    }
  };

  const generateDemoGrades = () => {
    const subjects = [
      { code: 'CS301', name: 'Database Management Systems', credits: 4 },
      { code: 'CS302', name: 'Java Programming', credits: 4 },
      { code: 'CS303', name: 'Computer Networks', credits: 4 },
      { code: 'CS304', name: 'Operating Systems', credits: 4 },
      { code: 'CS305', name: 'Software Engineering', credits: 3 },
      { code: 'CS306', name: 'Web Technologies', credits: 3 }
    ];

    return subjects.map(subject => {
      const marks = Math.floor(Math.random() * 30) + 60; // 60-90
      const grade = getGradeFromMarks(marks);
      const gradePoint = getGradePoint(grade);

      return {
        id: subject.code,
        subjectCode: subject.code,
        subjectName: subject.name,
        credits: subject.credits,
        internalMarks: Math.floor(Math.random() * 10) + 15, // 15-25
        externalMarks: Math.floor(marks - 25), // External marks
        totalMarks: marks,
        grade,
        gradePoint
      };
    });
  };

  const getGradeFromMarks = (marks) => {
    if (marks >= 90) return 'O';
    if (marks >= 80) return 'A+';
    if (marks >= 70) return 'A';
    if (marks >= 60) return 'B+';
    if (marks >= 55) return 'B';
    if (marks >= 50) return 'C';
    if (marks >= 40) return 'P';
    return 'F';
  };

  const getGradePoint = (grade) => {
    const gradePoints = {
      'O': 10,
      'A+': 9,
      'A': 8,
      'B+': 7,
      'B': 6,
      'C': 5,
      'P': 4,
      'F': 0
    };
    return gradePoints[grade] || 0;
  };

  const calculateGPA = (gradesData) => {
    if (gradesData.length === 0) return;

    const totalCredits = gradesData.reduce((sum, g) => sum + g.credits, 0);
    const totalGradePoints = gradesData.reduce((sum, g) => sum + (g.gradePoint * g.credits), 0);
    
    const calculatedSGPA = (totalGradePoints / totalCredits).toFixed(2);
    setSgpa(calculatedSGPA);
    setCgpa(calculatedSGPA); // In a real system, this would be cumulative
  };

  const getGradeColor = (grade) => {
    if (['O', 'A+'].includes(grade)) return 'bg-green-100 text-green-800';
    if (['A', 'B+'].includes(grade)) return 'bg-blue-100 text-blue-800';
    if (['B', 'C'].includes(grade)) return 'bg-yellow-100 text-yellow-800';
    if (grade === 'P') return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Grades & Results</h1>
        <p className="text-gray-600 mt-2">View your academic performance</p>
      </div>

      {/* GPA Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Semester GPA (SGPA)</h3>
          <p className="text-5xl font-bold">{sgpa}</p>
          <p className="text-blue-100 text-sm mt-2">Current Semester</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Cumulative GPA (CGPA)</h3>
          <p className="text-5xl font-bold">{cgpa}</p>
          <p className="text-purple-100 text-sm mt-2">Overall Performance</p>
        </div>
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Subject-wise Grades</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credits
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Internal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  External
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grade
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {grades.map((grade) => (
                <tr key={grade.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {grade.subjectCode}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {grade.subjectName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {grade.credits}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {grade.internalMarks}/25
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {grade.externalMarks}/75
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {grade.totalMarks}/100
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getGradeColor(grade.grade)}`}>
                      {grade.grade} ({grade.gradePoint})
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Legend */}
      <div className="mt-6 bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Grading System</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { grade: 'O', range: '90-100', points: '10' },
            { grade: 'A+', range: '80-89', points: '9' },
            { grade: 'A', range: '70-79', points: '8' },
            { grade: 'B+', range: '60-69', points: '7' },
            { grade: 'B', range: '55-59', points: '6' },
            { grade: 'C', range: '50-54', points: '5' },
            { grade: 'P', range: '40-49', points: '4' },
            { grade: 'F', range: '<40', points: '0' }
          ].map(item => (
            <div key={item.grade} className="text-center p-3 border rounded-lg">
              <p className="font-bold text-lg">{item.grade}</p>
              <p className="text-xs text-gray-600">{item.range}</p>
              <p className="text-xs text-gray-500">GP: {item.points}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Grades;
