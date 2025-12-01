import prisma from '../config/database.js';
import { enrichUserWithCurrentSemester } from '../utils/usn.util.js';

// Get user profile
export const getUserProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        collegeEmail: true,
        name: true,
        role: true,
        phoneNumber: true,
        usn: true,
        department: true,
        semester: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true
      }
    });

    // Enrich student data with current semester calculated from USN
    const enrichedUser = enrichUserWithCurrentSemester(user);

    res.json({ user: enrichedUser });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
  try {
    const { name, phoneNumber } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (phoneNumber) updateData.phoneNumber = phoneNumber;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        collegeEmail: true,
        name: true,
        role: true,
        phoneNumber: true,
        usn: true,
        department: true,
        semester: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        updatedAt: true
      }
    });

    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};
