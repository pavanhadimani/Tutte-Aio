import prisma from '../config/database.js';

async function checkSectionData() {
  try {
    // Group timetable entries by department, semester, and section
    const grouped = await prisma.timetable.groupBy({
      by: ['department', 'semester', 'section'],
      _count: {
        id: true
      }
    });

    console.log('Timetable entries grouped by department, semester, and section:');
    console.log(JSON.stringify(grouped, null, 2));

    // Also check a few sample entries for CSE SEM_3
    console.log('\n\nSample timetable entries for CSE SEM_3:');
    const samples = await prisma.timetable.findMany({
      where: {
        department: 'CSE',
        semester: 'SEM_3'
      },
      take: 10,
      include: {
        subject: {
          select: {
            code: true,
            name: true
          }
        }
      }
    });

    samples.forEach(entry => {
      console.log(`- Day ${entry.dayOfWeek}, Section: ${entry.section}, Subject: ${entry.subject.code}, Room: ${entry.room}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSectionData();
