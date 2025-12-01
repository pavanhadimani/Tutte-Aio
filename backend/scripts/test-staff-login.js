import prisma from '../config/database.js';
import bcrypt from 'bcrypt';

async function testStaffLogin() {
  try {
    const email = 'library@cambridge.edu.in';
    const testPassword = 'Staff@123';

    console.log('🔍 Testing staff login...\n');

    // Find staff
    const staff = await prisma.staff.findUnique({
      where: { collegeEmail: email }
    });

    if (!staff) {
      console.log('❌ Staff not found with email:', email);
      return;
    }

    console.log('✅ Staff found:');
    console.log('   Name:', staff.name);
    console.log('   Email:', staff.collegeEmail);
    console.log('   Staff ID:', staff.staffId);
    console.log('   Role:', staff.role);
    console.log('   Has password:', !!staff.password);
    console.log('   Password hash (first 10 chars):', staff.password?.substring(0, 10));
    console.log('   Password hash length:', staff.password?.length);

    // Test password
    console.log('\n🔐 Testing password comparison...');
    const isValid = await bcrypt.compare(testPassword, staff.password);
    
    if (isValid) {
      console.log('✅ Password is VALID! Login should work.');
    } else {
      console.log('❌ Password is INVALID! There\'s a problem.');
      console.log('\n💡 Let\'s try to fix it by rehashing the password...');
      
      const newHash = await bcrypt.hash(testPassword, 10);
      await prisma.staff.update({
        where: { id: staff.id },
        data: { password: newHash }
      });
      
      console.log('✅ Password updated! Try logging in again.');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testStaffLogin();
