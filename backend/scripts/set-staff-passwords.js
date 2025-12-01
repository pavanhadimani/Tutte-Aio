import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function setStaffPasswords() {
  console.log('🔐 Setting passwords for staff accounts...\n');

  const staffAccounts = [
    { email: 'library.nc@cambridge.edu.in', password: 'Library@123' },
    { email: 'hod.cse.nc@cambridge.edu.in', password: 'Hod@123' },
    { email: 'accounts.nc@cambridge.edu.in', password: 'Accounts@123' },
    { email: 'exam.nc@cambridge.edu.in', password: 'Exam@123' }
  ];

  try {
    for (const account of staffAccounts) {
      const hashedPassword = await bcrypt.hash(account.password, 10);
      
      await prisma.user.update({
        where: { collegeEmail: account.email },
        data: { password: hashedPassword }
      });

      console.log(`✅ Password set for ${account.email}`);
      console.log(`   Password: ${account.password}`);
    }

    console.log('\n✨ All staff passwords set successfully!');
    console.log('\n📋 Staff Login Credentials:');
    console.log('   LIBRARY STAFF: library.nc@cambridge.edu.in / Library@123');
    console.log('   HOD: hod.cse.nc@cambridge.edu.in / Hod@123');
    console.log('   ACCOUNTS: accounts.nc@cambridge.edu.in / Accounts@123');
    console.log('   EXAM: exam.nc@cambridge.edu.in / Exam@123');
    console.log('\n💡 Students will continue to use OTP-based login.');

  } catch (error) {
    console.error('❌ Error setting passwords:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

setStaffPasswords()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
