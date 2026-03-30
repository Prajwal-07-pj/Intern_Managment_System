import Notification from '../models/Notification.js';
import User from '../models/User.js';

/**
 * Automated notification helper functions
 * Sends notifications for various system events
 */

/**
 * Send notification when a new task is created
 * @param {Object} task - The created task object
 * @param {String} creatorId - ID of the user who created the task
 */
export const notifyTaskCreated = async (task, creatorId) => {
  try {
    const creator = await User.findById(creatorId);
    const assignedUser = await User.findById(task.assignedTo);

    if (!assignedUser) return;

    // Notification to the intern
    const internNotification = new Notification({
      title: '📋 New Task Assigned',
      message: `You have been assigned a new task: "${task.title}" by ${creator?.name || 'your mentor'}`,
      type: 'alert',
      priority: task.priority === 'High' ? 'high' : 'normal',
      recipients: 'specific',
      specificUsers: [task.assignedTo],
      sentBy: creatorId,
      status: 'sent',
    });

    // Notification to the mentor/creator (confirmation)
    const mentorNotification = new Notification({
      title: '✅ Task Created Successfully',
      message: `You assigned task "${task.title}" to ${assignedUser?.name || 'intern'}`,
      type: 'success',
      priority: 'normal',
      recipients: 'specific',
      specificUsers: [creatorId],
      sentBy: creatorId,
      status: 'sent',
    });

    await internNotification.save();
    await mentorNotification.save();
    console.log(`✅ Notification sent: Task "${task.title}" - to ${assignedUser.name} (intern) and ${creator?.name} (creator)`);
  } catch (error) {
    console.error('Error sending task creation notification:', error);
  }
};

/**
 * Send notification when task status changes
 * @param {Object} task - The updated task object
 * @param {String} oldStatus - Previous status
 * @param {String} updaterId - ID of user who updated the task
 */
export const notifyTaskStatusChanged = async (task, oldStatus, updaterId) => {
  try {
    if (oldStatus === task.status) return;

    const updater = await User.findById(updaterId);
    const creator = await User.findById(task.createdBy);
    const assignedUser = await User.findById(task.assignedTo);

    // Notify creator/mentor when intern updates status
    if (updaterId === task.assignedTo?.toString() && creator) {
      const notification = new Notification({
        title: '🔄 Task Status Updated',
        message: `${assignedUser?.name || 'An intern'} updated task "${task.title}" to ${task.status}`,
        type: 'update',
        priority: 'normal',
        recipients: 'specific',
        specificUsers: [task.createdBy],
        sentBy: updaterId,
        status: 'sent',
      });
      await notification.save();
      console.log(`✅ Notification sent: Task status change to mentor`);
    }

    // Notify intern when mentor/admin changes status
    if (updaterId !== task.assignedTo?.toString() && assignedUser) {
      const notification = new Notification({
        title: '🔄 Your Task Was Updated',
        message: `${updater?.name || 'Your mentor'} changed task "${task.title}" status to ${task.status}`,
        type: 'update',
        priority: 'normal',
        recipients: 'specific',
        specificUsers: [task.assignedTo],
        sentBy: updaterId,
        status: 'sent',
      });
      await notification.save();
      console.log(`✅ Notification sent: Task status change to intern`);
    }
  } catch (error) {
    console.error('Error sending task status change notification:', error);
  }
};

/**
 * Send notification when task is completed
 * @param {Object} task - The completed task
 * @param {String} completerId - ID of user who completed the task
 */
export const notifyTaskCompleted = async (task, completerId) => {
  try {
    const completer = await User.findById(completerId);
    const creator = await User.findById(task.createdBy);

    if (!creator) return;

    const notification = new Notification({
      title: '✅ Task Completed',
      message: `${completer?.name || 'An intern'} completed task: "${task.title}"`,
      type: 'success',
      priority: 'normal',
      recipients: 'specific',
      specificUsers: [task.createdBy],
      sentBy: completerId,
      status: 'sent',
    });

    await notification.save();
    console.log(`✅ Notification sent: Task completion to mentor`);
  } catch (error) {
    console.error('Error sending task completion notification:', error);
  }
};

/**
 * Send notification when task deadline is approaching
 * @param {Object} task - Task approaching deadline
 */
export const notifyTaskDeadlineApproaching = async (task) => {
  try {
    const assignedUser = await User.findById(task.assignedTo);
    if (!assignedUser) return;

    const daysLeft = Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24));

    const notification = new Notification({
      title: '⏰ Task Deadline Approaching',
      message: `Task "${task.title}" is due in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}!`,
      type: 'reminder',
      priority: daysLeft <= 1 ? 'urgent' : 'high',
      recipients: 'specific',
      specificUsers: [task.assignedTo],
      sentBy: task.createdBy,
      status: 'sent',
    });

    await notification.save();
    console.log(`✅ Notification sent: Deadline reminder for "${task.title}"`);
  } catch (error) {
    console.error('Error sending deadline notification:', error);
  }
};

/**
 * Send notification when feedback is given
 * @param {Object} feedback - Feedback object
 * @param {String} mentorId - ID of mentor giving feedback
 */
export const notifyFeedbackGiven = async (feedback, mentorId) => {
  try {
    const mentor = await User.findById(mentorId);
    const intern = await User.findById(feedback.intern);

    if (!intern) return;

    const ratingEmoji = feedback.rating >= 4 ? '⭐' : feedback.rating >= 3 ? '👍' : '📝';

    const notification = new Notification({
      title: `${ratingEmoji} New Feedback Received`,
      message: `${mentor?.name || 'Your mentor'} gave you feedback (${feedback.rating}/5): "${feedback.comment || 'Check the feedback section for details'}"`,
      type: 'update',
      priority: 'normal',
      recipients: 'specific',
      specificUsers: [feedback.intern],
      sentBy: mentorId,
      status: 'sent',
    });

    await notification.save();
    console.log(`✅ Notification sent: Feedback to ${intern.name}`);
  } catch (error) {
    console.error('Error sending feedback notification:', error);
  }
};

/**
 * Send notification when mentor is assigned to intern
 * @param {String} internId - ID of intern
 * @param {String} mentorId - ID of mentor
 * @param {String} adminId - ID of admin who made the assignment
 */
export const notifyMentorAssignment = async (internId, mentorId, adminId) => {
  try {
    const mentor = await User.findById(mentorId);
    const intern = await User.findById(internId);
    const admin = await User.findById(adminId);

    if (!mentor || !intern) return;

    // Notify intern
    const internNotification = new Notification({
      title: '👥 Mentor Assigned',
      message: `${mentor.name} has been assigned as your mentor. Reach out to them for guidance!`,
      type: 'announcement',
      priority: 'normal',
      recipients: 'specific',
      specificUsers: [internId],
      sentBy: adminId,
      status: 'sent',
    });

    // Notify mentor
    const mentorNotification = new Notification({
      title: '👤 New Intern Assigned',
      message: `${intern.name} has been assigned to you. Welcome your new mentee!`,
      type: 'announcement',
      priority: 'normal',
      recipients: 'specific',
      specificUsers: [mentorId],
      sentBy: adminId,
      status: 'sent',
    });

    await internNotification.save();
    await mentorNotification.save();
    console.log(`✅ Notification sent: Mentor assignment between ${intern.name} and ${mentor.name}`);
  } catch (error) {
    console.error('Error sending mentor assignment notification:', error);
  }
};

/**
 * Send system-wide announcement
 * @param {String} title - Announcement title
 * @param {String} message - Announcement message
 * @param {String} recipients - 'all', 'interns', 'mentors', 'admins'
 * @param {String} senderId - ID of sender (admin)
 * @param {String} priority - Notification priority
 */
export const sendSystemAnnouncement = async (title, message, recipients, senderId, priority = 'normal') => {
  try {
    const notification = new Notification({
      title: `📢 ${title}`,
      message,
      type: 'announcement',
      priority,
      recipients,
      sentBy: senderId,
      status: 'sent',
    });

    await notification.save();
    console.log(`✅ System announcement sent to ${recipients}`);
  } catch (error) {
    console.error('Error sending system announcement:', error);
  }
};
