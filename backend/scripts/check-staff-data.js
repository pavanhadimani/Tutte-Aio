import prisma from '../config/database.js';

async function checkStaffData() {
  try {
    // Get all staff accounts from Staff table
    const staffAccounts = await prisma.staff.findMany({
      select: {
        staffId: true,
        name: true,
        collegeEmail: true,
        department: true,
        designation: true,
        role: true,
        password: true,
        isActive: true
      }
    });

    console.log(`\n📊 Total Staff Accounts: ${staffAccounts.length}\n`);

    if (staffAccounts.length === 0) {
      console.log('❌ No staff accounts found in database!');
      console.log('\n💡 Run create-staff-accounts.js to create staff accounts');
    } else {
      console.log('Staff Accounts:');
      staffAccounts.forEach(staff => {
        const passwordStatus = staff.password ? '✅ Has password' : '❌ No password';
        const activeStatus = staff.isActive ? '✅ Active' : '❌ Inactive';
        console.log(`\n- ${staff.name} (${staff.staffId})`);
        console.log(`  Role: ${staff.role}`);
        console.log(`  Department: ${staff.department || 'Not assigned'}`);
        console.log(`  Designation: ${staff.designation || 'Not set'}`);
        console.log(`  Email: ${staff.collegeEmail}`);
        console.log(`  Password: ${passwordStatus}`);
        console.log(`  Status: ${activeStatus}`);
      });
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkStaffData();
