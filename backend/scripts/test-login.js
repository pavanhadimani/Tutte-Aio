import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testLogin() {
  const testEmail = 'gowrish.cse.nc@cambridge.edu.in';
  
  console.log('\n🔍 Testing login for:', testEmail);
  console.log('='.repeat(50));
  
  const user = await prisma.user.findUnique({
    where: { collegeEmail: testEmail }
  });
  
  if (user) {
    console.log('✅ User found!');
    console.log('Name:', user.name);
    console.log('USN:', user.usn);
    console.log('Department:', user.department);
    console.log('Semester:', user.semester);
    console.log('Email Verified:', user.isEmailVerified);
    console.log('Active:', user.isActive);
  } else {
    console.log('❌ No user found with this email');
    
    // Let's see what emails actually exist
    const allUsers = await prisma.user.findMany({
      select: { collegeEmail: true }
    });
    
    console.log('\nEmails in database:');
    allUsers.forEach(u => console.log('-', u.collegeEmail));
  }
  
  await prisma.$disconnect();
}

testLogin().catch(console.error);
