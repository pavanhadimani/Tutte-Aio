/**
 * USN Utility Functions
 * Parse USN and calculate current semester based on join year and roll number
 */

/**
 * Parse USN and calculate current semester
 * @param {string} usn - University Seat Number (e.g., 1AJ23CS402)
 * @returns {Object} - { department, semester, isValid, error }
 */
export const parseUSN = (usn) => {
  if (!usn || typeof usn !== 'string' || usn.length !== 10) {
    return { department: '', semester: '', isValid: false, error: 'Invalid USN length' };
  }

  // Extract components: 1AJ23CS402
  // Position 0-2: College (1AJ) - MUST be "1AJ"
  // Position 3-4: Year (23 = 2023)
  // Position 5-6: Department code (CS, CY, AI, DS, ME, EC)
  // Position 7-9: Roll number (001-399: Regular students, 400-999: Diploma/Lateral entry students)

  const collegeCode = usn.substring(0, 3).toUpperCase();

  // Validate college code - ONLY "1AJ" is valid
  if (collegeCode !== '1AJ') {
    return {
      department: '',
      semester: '',
      isValid: false,
      error: `Invalid college code "${collegeCode}". Must start with "1AJ"`
    };
  }

  const yearCode = usn.substring(3, 5);
  const deptCode = usn.substring(5, 7).toUpperCase();
  const rollNumStr = usn.substring(7, 10);
  const rollNum = parseInt(rollNumStr);

  // Validate roll number: Must be between 001 and 999
  if (rollNum === 0 || isNaN(rollNum)) {
    return {
      department: '',
      semester: '',
      isValid: false,
      error: `Invalid roll number "${rollNumStr}". Roll number must be between 001 and 999`
    };
  }

  // Calculate join year and validate
  const joinYear = 2000 + parseInt(yearCode);
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // 1-12

  // Validate year: Only reject future years (allow alumni from past years)
  if (joinYear > currentYear) {
    return {
      department: '',
      semester: '',
      isValid: false,
      error: `Invalid year "${yearCode}" (${joinYear}). Year cannot be in the future`
    };
  }

  // Map department codes to Department enum values
  const deptMap = {
    'CS': 'CSE',
    'CY': 'CSE', // Cyber Security
    'AI': 'CSE', // Artificial Intelligence
    'DS': 'CSE', // Data Science
    'ME': 'MECH',
    'EC': 'ECE'
  };

  const department = deptMap[deptCode] || '';

  // If department code is invalid, return error
  if (!department) {
    return {
      department: '',
      semester: '',
      isValid: false,
      error: `Invalid department code "${deptCode}". Valid codes: CS, CY, AI, DS, ME, EC`
    };
  }

  // Roll number >= 400 indicates Diploma/Lateral entry students
  const isDiplomaStudent = rollNum >= 400;

  // Calculate current semester
  // Academic year: June to May (Odd semester: June-Nov, Even semester: Dec-May)
  // Determine if current semester is odd (1,3,5,7) or even (2,4,6,8)
  const isOddSemester = currentMonth >= 6 && currentMonth <= 11;

  let semester = '';
  if (isDiplomaStudent) {
    // Diploma/Lateral entry students: Start in SEM_3, study with previous batch
    const yearsFromJoin = currentYear - (joinYear - 1);
    const semNumber = (yearsFromJoin * 2) + (isOddSemester ? 1 : 0);
    semester = `SEM_${Math.min(Math.max(semNumber, 1), 8)}`;
  } else {
    // Regular students (roll < 400): Start in SEM_1
    const yearsFromJoin = currentYear - joinYear;
    const semNumber = (yearsFromJoin * 2) + (isOddSemester ? 1 : 0);
    semester = `SEM_${Math.min(Math.max(semNumber, 1), 8)}`;
  }

  return {
    department,
    semester,
    isValid: true,
    error: ''
  };
};

/**
 * Get current semester for a user based on USN
 * Falls back to database semester if USN parsing fails
 * @param {Object} user - User object with usn and semester fields
 * @returns {string} - Current semester (e.g., "SEM_7")
 */
export const getCurrentSemester = (user) => {
  if (!user || !user.usn) {
    return user?.semester || 'SEM_1';
  }

  const parsed = parseUSN(user.usn);
  if (parsed.isValid && parsed.semester) {
    return parsed.semester;
  }

  // Fallback to stored semester if parsing fails
  return user.semester || 'SEM_1';
};

/**
 * Enrich user object with current semester calculated from USN
 * @param {Object} user - User object
 * @returns {Object} - User object with updated semester and userType
 */
export const enrichUserWithCurrentSemester = (user) => {
  if (!user) {
    return user;
  }

  // User model is only for students, so we can safely assume userType is 'student'
  const currentSemester = getCurrentSemester(user);
  return {
    ...user,
    semester: currentSemester,
    userType: 'student' // Add userType for frontend consumption
  };
};
