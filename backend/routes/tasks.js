import express from 'express';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { authenticateToken, adminOnly } from '../middleware/auth.js';import { notifyTaskCreated, notifyTaskStatusChanged, notifyTaskCompleted } from '../utils/notificationHelper.js';
const router = express.Router();

// Get all tasks
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, priority, assignedTo } = req.query;
    let query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
});

// Get task by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({ message: 'Error fetching task', error: error.message });
  }
});

// Create task (Admin/Mentor only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Only admin and mentor can create tasks
    if (!['admin', 'mentor'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only admins and mentors can create tasks' });
    }

    const { title, description, priority, assignedTo, startDate, dueDate, cohort } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: 'Title and assignedTo are required' });
    }

    // Verify assigned user is an intern
    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser || assignedUser.role !== 'intern') {
      return res.status(400).json({ message: 'Task must be assigned to an intern' });
    }

    const newTask = new Task({
      title,
      description,
      priority: priority || 'Medium',
      assignedTo,
      createdBy: req.user.userId,
      startDate,
      dueDate,
      cohort,
    });

    await newTask.save();
    await newTask.populate('assignedTo', 'name email role');
    await newTask.populate('createdBy', 'name email');

    // Send notification to assigned intern
    await notifyTaskCreated(newTask, req.user.userId);

    res.status(201).json({
      message: 'Task created successfully',
      task: newTask,
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
});

// Update task
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { title, description, priority, status, progress, dueDate } = req.body;

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Debug logging
    console.log('Task update request:');
    console.log('User:', req.user);
    console.log('Task createdBy:', task.createdBy?.toString());
    console.log('Task assignedTo:', task.assignedTo?.toString());

    // Only creator, assigned user, admin, or any mentor can update
    const isCreator = task.createdBy?.toString() === req.user.userId;
    const isAssigned = task.assignedTo?.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';
    const isMentor = req.user.role === 'mentor';

    console.log('Authorization check:', { isCreator, isAssigned, isAdmin, isMentor });

    if (!isCreator && !isAssigned && !isAdmin && !isMentor) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Store old status for notification
    const oldStatus = task.status;

    // Update fields
    if (title) task.title = title;
    if (description) task.description = description;
    if (priority) task.priority = priority;
    if (status) task.status = status;
    if (progress !== undefined) task.progress = progress;
    if (dueDate) task.dueDate = dueDate;

    await task.save();
    await task.populate('assignedTo', 'name email role');
    await task.populate('createdBy', 'name email');

    // Send notifications for status changes
    if (status && status !== oldStatus) {
      await notifyTaskStatusChanged(task, oldStatus, req.user.userId);
      
      // Special notification for task completion
      if (status === 'Completed') {
        await notifyTaskCompleted(task, req.user.userId);
      }
    }

    res.json({
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
});

// Delete task (Admin/Creator/Mentor)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Creator, admin, or any mentor can delete
    const isCreator = task.createdBy?.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';
    const isMentor = req.user.role === 'mentor';

    if (!isCreator && !isAdmin && !isMentor) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
});

// Get tasks for current user
router.get('/user/my-tasks', authenticateToken, async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.userId })
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1 });

    res.json(tasks);
  } catch (error) {
    console.error('Error fetching user tasks:', error);
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
});

export default router;
