import express from 'express';
import User from '../models/User.js';
import { authenticateToken, adminOnly } from '../middleware/auth.js';
import { notifyMentorAssignment } from '../utils/notificationHelper.js';
import { upload } from '../middleware/upload.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Get all interns
router.get('/', authenticateToken, async (req, res) => {
  try {
    const interns = await User.find({ role: 'intern' })
      .populate('assignedMentor', 'name email')
      .select('name email role createdAt assignedMentor profilePicture')
      .sort({ createdAt: -1 });

    res.json(interns);
  } catch (error) {
    console.error('Error fetching interns:', error);
    res.status(500).json({ message: 'Error fetching interns', error: error.message });
  }
});

// Get all mentors - MUST be before /:id route
router.get('/list/mentors', authenticateToken, async (req, res) => {
  try {
    const mentors = await User.find({ role: 'mentor' })
      .populate('assignedInterns', 'name email')
      .select('name email role createdAt assignedInterns profilePicture')
      .sort({ createdAt: -1 });

    res.json(mentors);
  } catch (error) {
    console.error('Error fetching mentors:', error);
    res.status(500).json({ message: 'Error fetching mentors', error: error.message });
  }
});

// Get admin stats - MUST be before /:id route
router.get('/stats/admin', authenticateToken, adminOnly, async (req, res) => {
  try {
    const totalInterns = await User.countDocuments({ role: 'intern' });
    const totalMentors = await User.countDocuments({ role: 'mentor' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalUsers = await User.countDocuments();

    res.json({
      totalInterns,
      totalMentors,
      totalAdmins,
      totalUsers,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
});

// Assign mentor to intern - MUST be before /:id route
router.post('/assign-mentor', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { internId, mentorId } = req.body;

    if (!internId || !mentorId) {
      return res.status(400).json({ message: 'Intern ID and Mentor ID are required' });
    }

    const intern = await User.findById(internId);
    const mentor = await User.findById(mentorId);

    if (!intern || intern.role !== 'intern') {
      return res.status(404).json({ message: 'Intern not found' });
    }

    if (!mentor || mentor.role !== 'mentor') {
      return res.status(404).json({ message: 'Mentor not found' });
    }

    // Remove intern from previous mentor's list if exists
    if (intern.assignedMentor) {
      await User.findByIdAndUpdate(
        intern.assignedMentor,
        { $pull: { assignedInterns: internId } }
      );
    }

    // Assign new mentor to intern
    intern.assignedMentor = mentorId;
    await intern.save();

    // Add intern to mentor's assigned list
    if (!mentor.assignedInterns.includes(internId)) {
      mentor.assignedInterns.push(internId);
      await mentor.save();
    }

    // Send notifications to both intern and mentor
    await notifyMentorAssignment(internId, mentorId, req.user.userId);

    res.json({
      message: 'Mentor assigned successfully',
      intern: intern.toJSON(),
    });
  } catch (error) {
    console.error('Error assigning mentor:', error);
    res.status(500).json({ message: 'Error assigning mentor', error: error.message });
  }
});

// Get intern by ID - MUST be after specific routes
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const intern = await User.findById(req.params.id).select('name email role createdAt profilePicture');

    if (!intern || intern.role !== 'intern') {
      return res.status(404).json({ message: 'Intern not found' });
    }

    res.json(intern);
  } catch (error) {
    console.error('Error fetching intern:', error);
    res.status(500).json({ message: 'Error fetching intern', error: error.message });
  }
});

// Update intern (Admin only)
router.put('/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { name, email } = req.body;

    const intern = await User.findById(req.params.id);
    if (!intern) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) intern.name = name;
    if (email) {
      const existingEmail = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      intern.email = email;
    }

    await intern.save();

    res.json({
      message: 'User updated successfully',
      user: intern.toJSON(),
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

// Delete user (Admin only)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting the last admin
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount === 1) {
        return res.status(400).json({ message: 'Cannot delete the last admin user' });
      }
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

// Upload profile picture
router.post('/profile-picture', authenticateToken, upload.single('profilePicture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete old profile picture if exists
    if (user.profilePicture) {
      const oldPicturePath = path.join(__dirname, '../../uploads/profiles', path.basename(user.profilePicture));
      if (fs.existsSync(oldPicturePath)) {
        fs.unlinkSync(oldPicturePath);
      }
    }

    // Save new profile picture URL
    const profilePictureUrl = `/uploads/profiles/${req.file.filename}`;
    user.profilePicture = profilePictureUrl;
    await user.save();

    res.json({
      message: 'Profile picture uploaded successfully',
      profilePicture: profilePictureUrl,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    res.status(500).json({ message: 'Error uploading profile picture', error: error.message });
  }
});

// Delete profile picture
router.delete('/profile-picture', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.profilePicture) {
      return res.status(400).json({ message: 'No profile picture to delete' });
    }

    // Delete profile picture file
    const picturePath = path.join(__dirname, '../../uploads/profiles', path.basename(user.profilePicture));
    if (fs.existsSync(picturePath)) {
      fs.unlinkSync(picturePath);
    }

    user.profilePicture = null;
    await user.save();

    res.json({
      message: 'Profile picture deleted successfully',
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Error deleting profile picture:', error);
    res.status(500).json({ message: 'Error deleting profile picture', error: error.message });
  }
});

export default router;
