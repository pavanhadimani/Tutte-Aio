import prisma from '../config/database.js';
import bcrypt from 'bcrypt';

async function createStaffAccounts() {
  try {
    console.log('🚀 Creating Staff Accounts...\n');

    // Hash the default password
    const defaultPassword = await bcrypt.hash('Staff@123', 10);

    // Staff data for different departments
    const staffData = [
      // CSE Department
      {
        staffId: 'HOD-CSE',
        collegeEmail: 'hod.cse@cambridge.edu.in',
        phoneNumber: '9876543210',
        name: 'Dr. Rajesh Kumar',
        role: 'HOD',
        department: 'CSE',
        designation: 'Head of Department',
        password: defaultPassword
      },
      {
        staffId: 'FAC-CSE-001',
        collegeEmail: 'priya.sharma@cambridge.edu.in',
        phoneNumber: '9876543211',
        name: 'Dr. Priya Sharma',
        role: 'FACULTY',
        department: 'CSE',
        designation: 'Professor',
        password: defaultPassword
      },
      {
        staffId: 'FAC-CSE-002',
        collegeEmail: 'amit.patel@cambridge.edu.in',
        phoneNumber: '9876543212',
        name: 'Mr. Amit Patel',
        role: 'FACULTY',
        department: 'CSE',
        designation: 'Assistant Professor',
        password: defaultPassword
      },

      // ISE Department
      {
        staffId: 'HOD-ISE',
        collegeEmail: 'hod.ise@cambridge.edu.in',
        phoneNumber: '9876543220',
        name: 'Dr. Anitha Rao',
        role: 'HOD',
        department: 'ISE',
        designation: 'Head of Department',
        password: defaultPassword
      },

      // ECE Department
      {
        staffId: 'HOD-ECE',
        collegeEmail: 'hod.ece@cambridge.edu.in',
        phoneNumber: '9876543230',
        name: 'Dr. Suresh Reddy',
        role: 'HOD',
        department: 'ECE',
        designation: 'Head of Department',
        password: defaultPassword
      },

      // Administrative Staff
      {
        staffId: 'LIB-001',
        collegeEmail: 'library@cambridge.edu.in',
        phoneNumber: '9876543240',
        name: 'Mrs. Lakshmi Iyer',
        role: 'LIBRARY_STAFF',
        department: null,
        designation: 'Chief Librarian',
        password: defaultPassword
      },
      {
        staffId: 'ACC-001',
        collegeEmail: 'accounts@cambridge.edu.in',
        phoneNumber: '9876543241',
        name: 'Mr. Ramesh Nair',
        role: 'ACCOUNTS_SECTION',
        department: null,
        designation: 'Accounts Officer',
        password: defaultPassword
      },
      {
        staffId: 'EXAM-001',
        collegeEmail: 'exam@cambridge.edu.in',
        phoneNumber: '9876543242',
        name: 'Mrs. Vidya Menon',
        role: 'EXAM_SECTION',
        department: null,
        designation: 'Exam Controller',
        password: defaultPassword
      },
      {
        staffId: 'ADMIN-001',
        collegeEmail: 'admin@cambridge.edu.in',
        phoneNumber: '9876543243',
        name: 'Mr. System Admin',
        role: 'ADMIN',
        department: null,
        designation: 'System Administrator',
        password: defaultPassword
      }
    ];

    // Create staff accounts
    let created = 0;
    let skipped = 0;

    for (const staff of staffData) {
      try {
        await prisma.staff.create({
          data: staff
        });
        console.log(`✅ Created: ${staff.name} (${staff.staffId}) - ${staff.role}`);
        created++;
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`⏭️  Skipped: ${staff.name} (${staff.staffId}) - Already exists`);
          skipped++;
        } else {
          throw error;
        }
      }
    }

    console.log(`\n✨ Staff Account Creation Complete!`);
    console.log(`\n� Summary:`);
    console.log(`   - Created: ${created}`);
    console.log(`   - Skipped: ${skipped}`);
    console.log(`   - Total: ${staffData.length}`);
    console.log(`\n🔑 Default Password: Staff@123`);
    console.log(`\n� Staff Logins:`);
    staffData.forEach(staff => {
      console.log(`   - ${staff.name}: ${staff.collegeEmail} / Staff@123`);
    });

  } catch (error) {
    console.error('❌ Error creating staff accounts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createStaffAccounts();
