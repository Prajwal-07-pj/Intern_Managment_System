import express from 'express';
import Feedback from '../models/Feedback.js';
import { authenticateToken } from '../middleware/auth.js';
import { notifyFeedbackGiven } from '../utils/notificationHelper.js';

const router = express.Router();

// Get all feedback
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { internId, mentorId, status } = req.query;
    let query = {};

    if (internId) query.intern = internId;
    if (mentorId) query.mentor = mentorId;
    if (status) query.status = status;

    const feedback = await Feedback.find(query)
      .populate('task', 'title priority status')
      .populate('intern', 'name email')
      .populate('mentor', 'name email')
      .sort({ createdAt: -1 });

    res.json(feedback);
  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({ message: 'Error fetching feedback', error: error.message });
  }
});

// Create feedback (Mentor only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'mentor') {
      return res.status(403).json({ message: 'Only mentors can create feedback' });
    }

    const { task, intern, rating, comment } = req.body;

    if (!task || !intern || !rating) {
      return res.status(400).json({ message: 'Task, intern, and rating are required' });
    }

    const newFeedback = new Feedback({
      task,
      intern,
      mentor: req.user.userId,
      rating,
      comment,
      status: 'Given',
    });

    await newFeedback.save();
    await newFeedback.populate('task', 'title priority status');
    await newFeedback.populate('intern', 'name email');
    await newFeedback.populate('mentor', 'name email');

    // Send notification to intern
    await notifyFeedbackGiven(newFeedback, req.user.userId);

    res.status(201).json({
      message: 'Feedback created successfully',
      feedback: newFeedback,
    });
  } catch (error) {
    console.error('Error creating feedback:', error);
    res.status(500).json({ message: 'Error creating feedback', error: error.message });
  }
});

// Update feedback (Mentor only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Only mentor who created it can update
    if (feedback.mentor.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to update this feedback' });
    }

    if (rating) feedback.rating = rating;
    if (comment) feedback.comment = comment;

    await feedback.save();
    await feedback.populate('task', 'title priority status');
    await feedback.populate('intern', 'name email');
    await feedback.populate('mentor', 'name email');

    res.json({
      message: 'Feedback updated successfully',
      feedback,
    });
  } catch (error) {
    console.error('Error updating feedback:', error);
    res.status(500).json({ message: 'Error updating feedback', error: error.message });
  }
});

export default router;
