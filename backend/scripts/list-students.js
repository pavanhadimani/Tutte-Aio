import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listStudents() {
  try {
    const students = await prisma.user.findMany({
      select: {
        collegeEmail: true,
        name: true,
        usn: true,
        department: true,
        semester: true,
        isEmailVerified: true,
        isActive: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`\n📚 Found ${students.length} student(s):\n`);
    
    if (students.length === 0) {
      console.log('❌ No students found in database!');
      console.log('\nTo create a student account, go to: http://localhost:3000/register');
    } else {
      students.forEach((student, index) => {
        console.log(`${index + 1}. ${student.collegeEmail}`);
        console.log(`   Name: ${student.name}`);
        console.log(`   USN: ${student.usn}`);
        console.log(`   Department: ${student.department}`);
        console.log(`   Semester: ${student.semester}`);
        console.log(`   Email Verified: ${student.isEmailVerified ? '✅' : '❌'}`);
        console.log(`   Active: ${student.isActive ? '✅' : '❌'}`);
        console.log('');
      });
    }

    console.log('\n💡 To login as a student:');
    console.log('1. Go to http://localhost:3000/login');
    console.log('2. Enter the student email');
    console.log('3. Request OTP (check backend console for OTP)');
    console.log('4. Enter the OTP to login\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listStudents();
