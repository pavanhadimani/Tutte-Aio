import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createAdminAndFaculty() {
  console.log('🚀 Creating ADMIN and FACULTY accounts...\n');

  const accounts = [
    {
      collegeEmail: 'admin.nc@cambridge.edu.in',
      name: 'System Administrator',
      role: 'ADMIN',
      phoneNumber: '9876543220',
      password: 'Admin@123'
    },
    {
      collegeEmail: 'faculty.cse.nc@cambridge.edu.in',
      name: 'CSE Faculty',
      role: 'FACULTY',
      phoneNumber: '9876543221',
      department: 'CSE',
      password: 'Faculty@123'
    }
  ];

  try {
    for (const account of accounts) {
      // Check if account already exists
      const existing = await prisma.user.findUnique({
        where: { collegeEmail: account.collegeEmail }
      });

      if (existing) {
        console.log(`⏭️  Skipping ${account.role} - already exists (${account.collegeEmail})`);
        
        // Update password if exists
        const hashedPassword = await bcrypt.hash(account.password, 10);
        await prisma.user.update({
          where: { collegeEmail: account.collegeEmail },
          data: { password: hashedPassword }
        });
        console.log(`   ✅ Password updated: ${account.password}`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(account.password, 10);

      // Create the user
      const { password, ...accountData } = account;
      const user = await prisma.user.create({
        data: {
          ...accountData,
          password: hashedPassword,
          isEmailVerified: true,
          isPhoneVerified: true,
          isActive: true
        }
      });

      console.log(`✅ Created ${account.role}: ${account.name} (${account.collegeEmail})`);
      console.log(`   Password: ${account.password}`);
    }

    console.log('\n✨ Admin and Faculty accounts ready!');
    console.log('\n📋 Login Credentials:');
    console.log('   ADMIN: admin.nc@cambridge.edu.in / Admin@123');
    console.log('   FACULTY: faculty.cse.nc@cambridge.edu.in / Faculty@123');
    console.log('\n💡 Use these accounts to manage the timetable system.');

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createAdminAndFaculty()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
