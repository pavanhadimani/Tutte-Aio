import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  
  console.log('\n=== ALL STUDENTS IN DATABASE ===\n');
  
  if (users.length === 0) {
    console.log('❌ No students found!\n');
  } else {
    users.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.collegeEmail}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   USN: ${user.usn}`);
      console.log('');
    });
  }
  
  console.log('Total students:', users.length);
  console.log('\n=== LOGIN GUIDE ===');
  console.log('For email: gowrishh.cse.nc@cambridge.edu.in');
  console.log('Type in login form: gowrishh.cse');
  console.log('(System will auto-add .nc@cambridge.edu.in)\n');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
