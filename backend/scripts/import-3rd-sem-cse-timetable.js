import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function import3rdSemCSETimetable() {
  console.log('🚀 Importing 3rd Semester CSE Timetable...\n');

  try {
    // Step 1: Create Subjects
    console.log('📚 Creating subjects...');
    
    const subjects = [
      { code: 'BCS301', name: 'Mathematics for Computer Science', faculty: 'Multiple', category: 'CORE', credits: 4, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS302', name: 'Digital Design & Computer Organization', faculty: 'Prof. Pothi Reddy K', category: 'INTEGRATED', credits: 4, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS303', name: 'Operating Systems', faculty: 'Multiple', category: 'INTEGRATED', credits: 4, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS304', name: 'Data Structures and Applications', faculty: 'Prof. Prabha Naik', category: 'CORE', credits: 3, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCSL305', name: 'Data Structures Lab', faculty: 'Prof. Prabha Naik', category: 'CORE', credits: 1, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS302L', name: 'DDCO Lab', faculty: 'Prof. Pothi Reddy K', category: 'CORE', credits: 2, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS306A', name: 'Object Oriented Programming with Java', faculty: 'Multiple', category: 'ELECTIVE', credits: 3, department: 'CSE', semester: 'SEM_3' },
      { code: 'BSCK307', name: 'Social Connect and Responsibility', faculty: 'Prof. V Ramesh Babu', category: 'CORE', credits: 1, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS358D', name: 'Data Visualization with Python', faculty: 'Prof. Varshini T R', category: 'ELECTIVE', credits: 1, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS303L', name: 'Operating Systems Lab', faculty: 'Multiple', category: 'CORE', credits: 2, department: 'CSE', semester: 'SEM_3' },
      { code: 'BCS306AL', name: 'Java Lab', faculty: 'Multiple', category: 'ELECTIVE', credits: 2, department: 'CSE', semester: 'SEM_3' },
      { code: 'BNSK359', name: 'NSS/PE/Yoga', faculty: 'Prof. Tukaram Naik', category: 'CORE', credits: 0, department: 'CSE', semester: 'SEM_3' },
    ];

    const createdSubjects = {};
    for (const subject of subjects) {
      const existing = await prisma.subject.findUnique({
        where: { code: subject.code }
      });

      if (existing) {
        console.log(`⏭️  Subject ${subject.code} already exists`);
        createdSubjects[subject.code] = existing;
      } else {
        const created = await prisma.subject.create({ data: subject });
        console.log(`✅ Created subject: ${subject.code} - ${subject.name}`);
        createdSubjects[subject.code] = created;
      }
    }

    // Step 2: Create Timetable Entries for Section A
    console.log('\n📅 Creating timetable for Section A...');
    const sectionATimetable = [
      // Monday - Section A Room: IoT Lab
      { dayOfWeek: 1, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS302', section: 'A', room: 'IoT Lab', slotNumber: 1 }, // DDCO
      { dayOfWeek: 1, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS301', section: 'A', room: 'IoT Lab', slotNumber: 2 }, // MATHS
      { dayOfWeek: 1, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS304', section: 'A', room: 'IoT Lab', slotNumber: 3 }, // DS
      { dayOfWeek: 1, startTime: '11:00', endTime: '11:15', section: 'A', isBreak: true }, // Tea Break
      { dayOfWeek: 1, startTime: '11:15', endTime: '12:05', subjectCode: 'BCSL305', section: 'A', room: 'LAB 1', slotNumber: 4 }, // DS LAB
      { dayOfWeek: 1, startTime: '12:05', endTime: '12:55', subjectCode: 'BCSL305', section: 'A', room: 'LAB 1', slotNumber: 5 }, // DS LAB
      { dayOfWeek: 1, startTime: '12:55', endTime: '13:30', section: 'A', isBreak: true }, // Lunch Break
      { dayOfWeek: 1, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS303', section: 'A', room: 'IoT Lab', slotNumber: 6 }, // OS
      { dayOfWeek: 1, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS306A', section: 'A', room: 'IoT Lab', slotNumber: 7 }, // JAVA
      { dayOfWeek: 1, startTime: '15:10', endTime: '16:00', subjectCode: 'BSCK307', section: 'A', room: 'IoT Lab', slotNumber: 8 }, // SCR
      
      // Tuesday
      { dayOfWeek: 2, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS306A', section: 'A', slotNumber: 1 }, // JAVA
      { dayOfWeek: 2, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS302', section: 'A', slotNumber: 2 }, // DDCO
      { dayOfWeek: 2, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS304', section: 'A', slotNumber: 3 }, // DS
      { dayOfWeek: 2, startTime: '11:00', endTime: '11:15', section: 'A', isBreak: true }, // Tea Break
      { dayOfWeek: 2, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS303', section: 'A', slotNumber: 4 }, // OS
      { dayOfWeek: 2, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS301', section: 'A', slotNumber: 5 }, // MATHS
      { dayOfWeek: 2, startTime: '12:55', endTime: '13:30', section: 'A', isBreak: true }, // Lunch Break
      { dayOfWeek: 2, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS303L', section: 'A', slotNumber: 6 }, // OS Lab
      { dayOfWeek: 2, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS303L', section: 'A', slotNumber: 7 }, // OS Lab
      { dayOfWeek: 2, startTime: '15:10', endTime: '16:00', subjectCode: 'BNSK359', section: 'A', slotNumber: 8 }, // NSS
      
      // Wednesday
      { dayOfWeek: 3, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS304', section: 'A', slotNumber: 1 }, // DS
      { dayOfWeek: 3, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS306A', section: 'A', slotNumber: 2 }, // JAVA
      { dayOfWeek: 3, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS301', section: 'A', slotNumber: 3 }, // MATHS
      { dayOfWeek: 3, startTime: '11:00', endTime: '11:15', section: 'A', isBreak: true }, // Tea Break
      { dayOfWeek: 3, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS358D', section: 'A', slotNumber: 4 }, // DV Lab
      { dayOfWeek: 3, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS358D', section: 'A', slotNumber: 5 }, // DV Lab
      { dayOfWeek: 3, startTime: '12:55', endTime: '13:30', section: 'A', isBreak: true }, // Lunch Break
      { dayOfWeek: 3, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS302', section: 'A', slotNumber: 6 }, // DDCO
      { dayOfWeek: 3, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS306A', section: 'A', slotNumber: 7 }, // JAVA
      
      // Thursday
      { dayOfWeek: 4, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS306A', section: 'A', slotNumber: 1 }, // JAVA
      { dayOfWeek: 4, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS302L', section: 'A', slotNumber: 2 }, // DDCO Lab
      { dayOfWeek: 4, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS302L', section: 'A', slotNumber: 3 }, // DDCO Lab
      { dayOfWeek: 4, startTime: '11:00', endTime: '11:15', section: 'A', isBreak: true }, // Tea Break
      { dayOfWeek: 4, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS304', section: 'A', slotNumber: 4 }, // DS
      { dayOfWeek: 4, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS302', section: 'A', slotNumber: 5 }, // DDCO
      { dayOfWeek: 4, startTime: '12:55', endTime: '13:30', section: 'A', isBreak: true }, // Lunch Break
      { dayOfWeek: 4, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS301', section: 'A', slotNumber: 6 }, // MATHS
      { dayOfWeek: 4, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS303', section: 'A', slotNumber: 7 }, // OS
      
      // Friday
      { dayOfWeek: 5, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS303', section: 'A', slotNumber: 1 }, // OS
      { dayOfWeek: 5, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS303', section: 'A', slotNumber: 2 }, // OS
      { dayOfWeek: 5, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS302', section: 'A', slotNumber: 3 }, // DDCO
      { dayOfWeek: 5, startTime: '11:00', endTime: '11:15', section: 'A', isBreak: true }, // Tea Break
      { dayOfWeek: 5, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS306AL', section: 'A', slotNumber: 4 }, // Java Lab
      { dayOfWeek: 5, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS306AL', section: 'A', slotNumber: 5 }, // Java Lab
      { dayOfWeek: 5, startTime: '12:55', endTime: '13:30', section: 'A', isBreak: true }, // Lunch Break
      { dayOfWeek: 5, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS301', section: 'A', slotNumber: 6 }, // MATHS
      { dayOfWeek: 5, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS304', section: 'A', slotNumber: 7 }, // DS
    ];

    // Section B Timetable
    console.log('\n📅 Creating timetable for Section B...');
    const sectionBTimetable = [
      // Monday
      { dayOfWeek: 1, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS304', section: 'B', slotNumber: 1 }, // DS
      { dayOfWeek: 1, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS303', section: 'B', slotNumber: 2 }, // OS
      { dayOfWeek: 1, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS306A', section: 'B', slotNumber: 3 }, // JAVA
      { dayOfWeek: 1, startTime: '11:00', endTime: '11:15', section: 'B', isBreak: true },
      { dayOfWeek: 1, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS301', section: 'B', slotNumber: 4 }, // MATHS
      { dayOfWeek: 1, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS302', section: 'B', slotNumber: 5 }, // DDCO
      { dayOfWeek: 1, startTime: '12:55', endTime: '13:30', section: 'B', isBreak: true },
      { dayOfWeek: 1, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS302L', section: 'B', slotNumber: 6 }, // DDCO Lab
      { dayOfWeek: 1, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS302L', section: 'B', slotNumber: 7 }, // DDCO Lab
      { dayOfWeek: 1, startTime: '15:10', endTime: '16:00', subjectCode: 'BNSK359', section: 'B', slotNumber: 8 }, // NSS
      
      // Tuesday
      { dayOfWeek: 2, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS303', section: 'B', slotNumber: 1 }, // OS
      { dayOfWeek: 2, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS306A', section: 'B', slotNumber: 2 }, // JAVA
      { dayOfWeek: 2, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS301', section: 'B', slotNumber: 3 }, // MATHS
      { dayOfWeek: 2, startTime: '11:00', endTime: '11:15', section: 'B', isBreak: true },
      { dayOfWeek: 2, startTime: '11:15', endTime: '12:05', subjectCode: 'BCSL305', section: 'B', slotNumber: 4 }, // DS Lab
      { dayOfWeek: 2, startTime: '12:05', endTime: '12:55', subjectCode: 'BCSL305', section: 'B', slotNumber: 5 }, // DS Lab
      { dayOfWeek: 2, startTime: '12:55', endTime: '13:30', section: 'B', isBreak: true },
      { dayOfWeek: 2, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS302', section: 'B', slotNumber: 6 }, // DDCO
      { dayOfWeek: 2, startTime: '14:20', endTime: '15:10', subjectCode: 'BSCK307', section: 'B', slotNumber: 7 }, // SCR
      
      // Wednesday
      { dayOfWeek: 3, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS303', section: 'B', slotNumber: 1 }, // OS
      { dayOfWeek: 3, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS302', section: 'B', slotNumber: 2 }, // DDCO
      { dayOfWeek: 3, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS304', section: 'B', slotNumber: 3 }, // DS
      { dayOfWeek: 3, startTime: '11:00', endTime: '11:15', section: 'B', isBreak: true },
      { dayOfWeek: 3, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS306AL', section: 'B', slotNumber: 4 }, // Java Lab
      { dayOfWeek: 3, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS306AL', section: 'B', slotNumber: 5 }, // Java Lab
      { dayOfWeek: 3, startTime: '12:55', endTime: '13:30', section: 'B', isBreak: true },
      { dayOfWeek: 3, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS303', section: 'B', slotNumber: 6 }, // OS
      { dayOfWeek: 3, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS301', section: 'B', slotNumber: 7 }, // MATHS
      { dayOfWeek: 3, startTime: '15:10', endTime: '16:00', subjectCode: 'BCS302', section: 'B', slotNumber: 8 }, // DDCO
      
      // Thursday
      { dayOfWeek: 4, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS301', section: 'B', slotNumber: 1 }, // MATHS
      { dayOfWeek: 4, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS304', section: 'B', slotNumber: 2 }, // DS
      { dayOfWeek: 4, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS306A', section: 'B', slotNumber: 3 }, // JAVA
      { dayOfWeek: 4, startTime: '11:00', endTime: '11:15', section: 'B', isBreak: true },
      { dayOfWeek: 4, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS358D', section: 'B', slotNumber: 4 }, // DV Lab
      { dayOfWeek: 4, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS358D', section: 'B', slotNumber: 5 }, // DV Lab
      { dayOfWeek: 4, startTime: '12:55', endTime: '13:30', section: 'B', isBreak: true },
      { dayOfWeek: 4, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS306A', section: 'B', slotNumber: 6 }, // JAVA
      { dayOfWeek: 4, startTime: '14:20', endTime: '15:10', subjectCode: 'BNSK359', section: 'B', slotNumber: 7 }, // NSS
      
      // Friday
      { dayOfWeek: 5, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS306A', section: 'B', slotNumber: 1 }, // JAVA
      { dayOfWeek: 5, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS303', section: 'B', slotNumber: 2 }, // OS
      { dayOfWeek: 5, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS301', section: 'B', slotNumber: 3 }, // MATHS
      { dayOfWeek: 5, startTime: '11:00', endTime: '11:15', section: 'B', isBreak: true },
      { dayOfWeek: 5, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS304', section: 'B', slotNumber: 4 }, // DS
      { dayOfWeek: 5, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS302', section: 'B', slotNumber: 5 }, // DDCO
      { dayOfWeek: 5, startTime: '12:55', endTime: '13:30', section: 'B', isBreak: true },
      { dayOfWeek: 5, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS303L', section: 'B', slotNumber: 6 }, // OS Lab
      { dayOfWeek: 5, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS303L', section: 'B', slotNumber: 7 }, // OS Lab
    ];

    // Section C Timetable
    console.log('\n📅 Creating timetable for Section C...');
    const sectionCTimetable = [
      // Monday
      { dayOfWeek: 1, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS301', section: 'C', slotNumber: 1 }, // MATHS
      { dayOfWeek: 1, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS306A', section: 'C', slotNumber: 2 }, // JAVA
      { dayOfWeek: 1, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS302', section: 'C', slotNumber: 3 }, // DDCO
      { dayOfWeek: 1, startTime: '11:00', endTime: '11:15', section: 'C', isBreak: true },
      { dayOfWeek: 1, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS303L', section: 'C', slotNumber: 4 }, // OS Lab
      { dayOfWeek: 1, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS303L', section: 'C', slotNumber: 5 }, // OS Lab
      { dayOfWeek: 1, startTime: '12:55', endTime: '13:30', section: 'C', isBreak: true },
      { dayOfWeek: 1, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS301', section: 'C', slotNumber: 6 }, // MATHS
      { dayOfWeek: 1, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS303', section: 'C', slotNumber: 7 }, // OS
      
      // Tuesday
      { dayOfWeek: 2, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS304', section: 'C', slotNumber: 1 }, // DS
      { dayOfWeek: 2, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS306A', section: 'C', slotNumber: 2 }, // JAVA
      { dayOfWeek: 2, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS303', section: 'C', slotNumber: 3 }, // OS
      { dayOfWeek: 2, startTime: '11:00', endTime: '11:15', section: 'C', isBreak: true },
      { dayOfWeek: 2, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS302L', section: 'C', slotNumber: 4 }, // DDCO Lab
      { dayOfWeek: 2, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS302L', section: 'C', slotNumber: 5 }, // DDCO Lab
      { dayOfWeek: 2, startTime: '12:55', endTime: '13:30', section: 'C', isBreak: true },
      { dayOfWeek: 2, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS306A', section: 'C', slotNumber: 6 }, // JAVA
      { dayOfWeek: 2, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS304', section: 'C', slotNumber: 7 }, // DS
      { dayOfWeek: 2, startTime: '15:10', endTime: '16:00', subjectCode: 'BCS302', section: 'C', slotNumber: 8 }, // DDCO
      
      // Wednesday
      { dayOfWeek: 3, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS301', section: 'C', slotNumber: 1 }, // MATHS
      { dayOfWeek: 3, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS306A', section: 'C', slotNumber: 2 }, // JAVA
      { dayOfWeek: 3, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS303', section: 'C', slotNumber: 3 }, // OS
      { dayOfWeek: 3, startTime: '11:00', endTime: '11:15', section: 'C', isBreak: true },
      { dayOfWeek: 3, startTime: '11:15', endTime: '12:05', subjectCode: 'BCSL305', section: 'C', slotNumber: 4 }, // DS Lab
      { dayOfWeek: 3, startTime: '12:05', endTime: '12:55', subjectCode: 'BCSL305', section: 'C', slotNumber: 5 }, // DS Lab
      { dayOfWeek: 3, startTime: '12:55', endTime: '13:30', section: 'C', isBreak: true },
      { dayOfWeek: 3, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS304', section: 'C', slotNumber: 6 }, // DS
      { dayOfWeek: 3, startTime: '14:20', endTime: '15:10', subjectCode: 'BSCK307', section: 'C', slotNumber: 7 }, // SCR
      { dayOfWeek: 3, startTime: '15:10', endTime: '16:00', subjectCode: 'BNSK359', section: 'C', slotNumber: 8 }, // NSS
      
      // Thursday
      { dayOfWeek: 4, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS303', section: 'C', slotNumber: 1 }, // OS
      { dayOfWeek: 4, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS306A', section: 'C', slotNumber: 2 }, // JAVA
      { dayOfWeek: 4, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS301', section: 'C', slotNumber: 3 }, // MATHS
      { dayOfWeek: 4, startTime: '11:00', endTime: '11:15', section: 'C', isBreak: true },
      { dayOfWeek: 4, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS306AL', section: 'C', slotNumber: 4 }, // Java Lab
      { dayOfWeek: 4, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS306AL', section: 'C', slotNumber: 5 }, // Java Lab
      { dayOfWeek: 4, startTime: '12:55', endTime: '13:30', section: 'C', isBreak: true },
      { dayOfWeek: 4, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS302', section: 'C', slotNumber: 6 }, // DDCO
      { dayOfWeek: 4, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS304', section: 'C', slotNumber: 7 }, // DS
      
      // Friday
      { dayOfWeek: 5, startTime: '08:30', endTime: '09:20', subjectCode: 'BCS302', section: 'C', slotNumber: 1 }, // DDCO
      { dayOfWeek: 5, startTime: '09:20', endTime: '10:10', subjectCode: 'BCS301', section: 'C', slotNumber: 2 }, // MATHS
      { dayOfWeek: 5, startTime: '10:10', endTime: '11:00', subjectCode: 'BCS304', section: 'C', slotNumber: 3 }, // DS
      { dayOfWeek: 5, startTime: '11:00', endTime: '11:15', section: 'C', isBreak: true },
      { dayOfWeek: 5, startTime: '11:15', endTime: '12:05', subjectCode: 'BCS358D', section: 'C', slotNumber: 4 }, // DV Lab
      { dayOfWeek: 5, startTime: '12:05', endTime: '12:55', subjectCode: 'BCS358D', section: 'C', slotNumber: 5 }, // DV Lab
      { dayOfWeek: 5, startTime: '12:55', endTime: '13:30', section: 'C', isBreak: true },
      { dayOfWeek: 5, startTime: '13:30', endTime: '14:20', subjectCode: 'BCS302', section: 'C', slotNumber: 6 }, // DDCO
      { dayOfWeek: 5, startTime: '14:20', endTime: '15:10', subjectCode: 'BCS303', section: 'C', slotNumber: 7 }, // OS
    ];

    // Combine all timetables
    const allTimetables = [...sectionATimetable, ...sectionBTimetable, ...sectionCTimetable];

    // Insert timetable entries
    for (const entry of allTimetables) {
      const { subjectCode, ...entryData } = entry;
      
      if (entry.isBreak) {
        // Skip breaks - we'll just leave them as gaps in the schedule
        continue;
      } else {
        const subject = createdSubjects[subjectCode];
        if (!subject) {
          console.error(`⚠️  Subject ${subjectCode} not found`);
          continue;
        }

        // Set default room if not provided
        let room = entry.room;
        if (!room) {
          if (entry.section === 'A') room = 'IoT Lab';
          else if (entry.section === 'B') room = 'E-204';
          else if (entry.section === 'C') room = '56';
        }

        await prisma.timetable.create({
          data: {
            ...entryData,
            subjectId: subject.id,
            department: 'CSE',
            semester: 'SEM_3',
            room
          }
        });
      }
    }

    console.log(`\n✅ Created ${allTimetables.length} timetable entries`);
    console.log('\n✨ 3rd Semester CSE Timetable imported successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Subjects: ${Object.keys(createdSubjects).length}`);
    console.log(`   - Section A: ${sectionATimetable.length} slots`);
    console.log(`   - Section B: ${sectionBTimetable.length} slots`);
    console.log(`   - Section C: ${sectionCTimetable.length} slots`);
    console.log(`   - Total Entries: ${allTimetables.length}`);

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

import3rdSemCSETimetable()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
