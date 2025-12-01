import prisma from '../config/database.js';

async function seedAcademicEvents() {
  console.log('🌱 Seeding academic events...');

  try {
    // Find a staff member to assign as creator
    const staff = await prisma.staff.findFirst({
      where: { role: 'HOD' },
    });

    if (!staff) {
      console.log('⚠️  No HOD staff found. Please create staff accounts first.');
      return;
    }

    const events = [
      // CSE SEM_3 Events
      {
        title: 'Internal Test 1 - Data Structures',
        description: 'First internal test covering topics: Arrays, Linked Lists, Stacks, and Queues',
        eventType: 'INTERNAL_TEST',
        department: 'CSE',
        semester: 'SEM_3',
        subject: 'Data Structures (BCS301)',
        section: null, // All sections
        scheduledAt: new Date('2025-11-20T09:00:00'),
        endTime: new Date('2025-11-20T10:30:00'),
        venue: 'Main Block Classrooms',
        duration: 90,
        instructions: 'Bring your ID card and calculator. No mobile phones allowed.',
        syllabus: 'Module 1 and Module 2',
        maxMarks: 20,
        createdById: staff.id,
      },
      {
        title: 'Internal Test 1 - Operating Systems',
        description: 'First internal test for Operating Systems',
        eventType: 'INTERNAL_TEST',
        department: 'CSE',
        semester: 'SEM_3',
        subject: 'Operating Systems (BCS302)',
        section: null,
        scheduledAt: new Date('2025-11-22T10:00:00'),
        endTime: new Date('2025-11-22T11:30:00'),
        venue: 'Main Block Classrooms',
        duration: 90,
        maxMarks: 20,
        createdById: staff.id,
      },
      {
        title: 'DS Lab Practical - Stack Implementation',
        description: 'Implement Stack using arrays and linked lists',
        eventType: 'PRACTICAL',
        department: 'CSE',
        semester: 'SEM_3',
        subject: 'Data Structures Lab',
        section: 'A',
        scheduledAt: new Date('2025-11-18T14:00:00'),
        endTime: new Date('2025-11-18T17:00:00'),
        venue: 'Lab 2, 3',
        duration: 180,
        instructions: 'Complete the pre-lab assignment before attending',
        maxMarks: 10,
        createdById: staff.id,
      },
      {
        title: 'Project Submission - Mini Project',
        description: 'Submit your mini project documentation and code',
        eventType: 'PROJECT_SUBMISSION',
        department: 'CSE',
        semester: 'SEM_3',
        subject: 'Mini Project',
        section: null,
        scheduledAt: new Date('2025-12-05T17:00:00'),
        venue: 'HOD Office',
        instructions: 'Submit both soft copy and hard copy. Include source code, documentation, and PPT.',
        createdById: staff.id,
      },
      {
        title: 'Semester End Exam - Data Structures',
        description: 'Final semester examination',
        eventType: 'SEMESTER_EXAM',
        department: 'CSE',
        semester: 'SEM_3',
        subject: 'Data Structures (BCS301)',
        section: null,
        scheduledAt: new Date('2025-12-15T09:00:00'),
        endTime: new Date('2025-12-15T12:00:00'),
        venue: 'Exam Halls',
        duration: 180,
        instructions: 'Report 30 minutes early. Bring hall ticket and ID card.',
        maxMarks: 80,
        createdById: staff.id,
      },
      {
        title: 'Workshop - Cloud Computing Basics',
        description: 'Introduction to AWS and Azure cloud platforms',
        eventType: 'WORKSHOP',
        department: 'CSE',
        semester: 'SEM_3',
        subject: null,
        section: null,
        scheduledAt: new Date('2025-11-25T14:00:00'),
        endTime: new Date('2025-11-25T17:00:00'),
        venue: 'Seminar Hall',
        duration: 180,
        instructions: 'Bring your laptop. Registration mandatory.',
        createdById: staff.id,
      },
      // ISE Events
      {
        title: 'Internal Test 1 - DBMS',
        description: 'Database Management Systems - Internal Test 1',
        eventType: 'INTERNAL_TEST',
        department: 'ISE',
        semester: 'SEM_3',
        subject: 'Database Management Systems',
        section: null,
        scheduledAt: new Date('2025-11-21T09:00:00'),
        endTime: new Date('2025-11-21T10:30:00'),
        venue: 'Main Block Classrooms',
        duration: 90,
        maxMarks: 20,
        createdById: staff.id,
      },
      // ECE Events
      {
        title: 'Internal Test 1 - Analog Electronics',
        description: 'First internal test for Analog Electronics',
        eventType: 'INTERNAL_TEST',
        department: 'ECE',
        semester: 'SEM_3',
        subject: 'Analog Electronics',
        section: null,
        scheduledAt: new Date('2025-11-23T10:00:00'),
        endTime: new Date('2025-11-23T11:30:00'),
        venue: 'Main Block Classrooms',
        duration: 90,
        maxMarks: 20,
        createdById: staff.id,
      },
    ];

    // Create events
    for (const eventData of events) {
      const event = await prisma.academicEvent.create({
        data: eventData,
      });
      console.log(`✅ Created event: ${event.title}`);
    }

    console.log(`\n🎉 Successfully seeded ${events.length} academic events!`);
  } catch (error) {
    console.error('❌ Error seeding academic events:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedAcademicEvents()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
