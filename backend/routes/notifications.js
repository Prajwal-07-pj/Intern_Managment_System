import express from 'express';
import Notification from '../models/Notification.js';
import { authenticateToken, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Get all notifications for current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, priority, type } = req.query;
    const userRole = req.user.role;
    
    let query = {
      $or: [
        { recipients: 'all' },
        { recipients: userRole + 's' }, // 'interns', 'mentors', 'admins'
        { specificUsers: req.user.userId }
      ],
      status: 'sent'
    };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (type) query.type = type;

    // Check if not expired
    query.$or.push({ expiresAt: { $exists: false } });
    query.$or.push({ expiresAt: { $gte: new Date() } });

    const notifications = await Notification.find(query)
      .populate('sentBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
});

// Get all notifications (admin only - for management)
router.get('/all', authenticateToken, adminOnly, async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate('sentBy', 'name email')
      .populate('specificUsers', 'name email')
      .sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    console.error('Error fetching all notifications:', error);
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
});

// Create notification (admin only)
router.post('/', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { title, message, type, priority, recipients, specificUsers, scheduledFor, expiresAt } = req.body;

    if (!title || !message || !recipients) {
      return res.status(400).json({ message: 'Title, message, and recipients are required' });
    }

    if (recipients === 'specific' && (!specificUsers || specificUsers.length === 0)) {
      return res.status(400).json({ message: 'Specific users must be provided when recipients is "specific"' });
    }

    const status = scheduledFor && new Date(scheduledFor) > new Date() ? 'scheduled' : 'sent';

    const newNotification = new Notification({
      title,
      message,
      type: type || 'announcement',
      priority: priority || 'normal',
      recipients,
      specificUsers: recipients === 'specific' ? specificUsers : [],
      sentBy: req.user.userId,
      scheduledFor: scheduledFor || null,
      expiresAt: expiresAt || null,
      status,
    });

    await newNotification.save();
    await newNotification.populate('sentBy', 'name email');

    res.status(201).json({
      message: 'Notification created successfully',
      notification: newNotification,
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ message: 'Error creating notification', error: error.message });
  }
});

// Mark notification as read
router.post('/:id/read', authenticateToken, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check if already read by this user
    const alreadyRead = notification.readBy.some(
      r => r.user.toString() === req.user.userId
    );

    if (!alreadyRead) {
      notification.readBy.push({
        user: req.user.userId,
        readAt: new Date(),
      });
      await notification.save();
    }

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Error updating notification', error: error.message });
  }
});

// Delete notification (admin only)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ message: 'Error deleting notification', error: error.message });
  }
});

// Get notification stats (admin only)
router.get('/stats/overview', authenticateToken, adminOnly, async (req, res) => {
  try {
    const totalNotifications = await Notification.countDocuments();
    const sentNotifications = await Notification.countDocuments({ status: 'sent' });
    const scheduledNotifications = await Notification.countDocuments({ status: 'scheduled' });
    const draftNotifications = await Notification.countDocuments({ status: 'draft' });

    res.json({
      total: totalNotifications,
      sent: sentNotifications,
      scheduled: scheduledNotifications,
      draft: draftNotifications,
    });
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
});

export default router;
