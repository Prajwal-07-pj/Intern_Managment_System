# 🔔 Automated Notification System

## Overview
The Intern Management System now features a **fully automated notification system** that keeps users informed about important events in real-time.

## ✨ Automated Notifications

### 1. Task Notifications

#### **New Task Assigned**
- **Trigger**: When admin/mentor creates a new task
- **Recipient**: Assigned intern
- **Message**: "📋 New Task Assigned - You have been assigned a new task: [Task Title] by [Creator Name]"
- **Priority**: High for high-priority tasks, Normal otherwise

#### **Task Status Changed**
- **Trigger**: When task status is updated
- **Recipients**: 
  - If intern updates: Notify mentor/creator
  - If mentor updates: Notify assigned intern
- **Message**: "🔄 Task Status Updated - [Task Title] changed to [New Status]"

#### **Task Completed**
- **Trigger**: When task status is set to "Completed"
- **Recipient**: Task creator (mentor/admin)
- **Message**: "✅ Task Completed - [Intern Name] completed task: [Task Title]"

### 2. Feedback Notifications

#### **New Feedback Received**
- **Trigger**: When mentor submits feedback
- **Recipient**: Intern receiving feedback
- **Message**: "[⭐/👍/📝] New Feedback Received - [Mentor Name] gave you feedback ([Rating]/5): [Comment]"
- **Icon**: Based on rating (⭐ for 4-5, 👍 for 3, 📝 for <3)

### 3. Mentor Assignment Notifications

#### **Mentor Assigned to Intern**
- **Trigger**: When admin assigns a mentor to an intern
- **Recipients**: Both intern and mentor
- **Messages**:
  - **To Intern**: "👥 Mentor Assigned - [Mentor Name] has been assigned as your mentor"
  - **To Mentor**: "👤 New Intern Assigned - [Intern Name] has been assigned to you"

### 4. System Announcements

Admins can send announcements to:
- All users
- Only interns
- Only mentors
- Only admins
- Specific users

## 🔧 Implementation Details

### Backend Components

#### **Notification Helper** (`backend/utils/notificationHelper.js`)
- Centralized utility for creating notifications
- Functions:
  - `notifyTaskCreated()` - New task assigned
  - `notifyTaskStatusChanged()` - Task status updated
  - `notifyTaskCompleted()` - Task marked complete
  - `notifyTaskDeadlineApproaching()` - Deadline reminder (for future cron job)
  - `notifyFeedbackGiven()` - Feedback submitted
  - `notifyMentorAssignment()` - Mentor-intern pairing
  - `sendSystemAnnouncement()` - Admin announcements

#### **Updated Routes**
- `backend/routes/tasks.js` - Triggers task notifications
- `backend/routes/feedback.js` - Triggers feedback notifications
- `backend/routes/users.js` - Triggers mentor assignment notifications

### Frontend Components

#### **Navbar Bell Icon** (`src/components/Navbar.jsx`)
- Real-time notification display
- Shows unread count badge
- Dropdown with 5 most recent notifications
- Auto-refreshes every 30 seconds
- Click to view full notification page

#### **Notification Page** (`src/pages/Notification.jsx`)
- Complete notification management
- Mark as read/unread
- Delete notifications
- Filter by type/priority
- Admin: Send announcements to users

## 📊 Notification Types & Priorities

### Types
- `announcement` - System-wide or admin announcements
- `reminder` - Deadline reminders
- `alert` - New tasks, important updates
- `update` - Status changes, modifications
- `success` - Completions, achievements

### Priorities
- `urgent` - Critical deadlines (1 day or less)
- `high` - Important tasks, high-priority assignments
- `normal` - Standard updates (default)
- `low` - Informational messages

## 🎯 User Experience

### For Interns
- Get notified when:
  - New tasks are assigned
  - Task details change
  - Feedback is received
  - Mentor is assigned
  - Deadlines approaching

### For Mentors
- Get notified when:
  - Interns complete tasks
  - Interns update task status
  - New interns are assigned
  - System announcements

### For Admins
- Can send announcements to any user group
- Receive notifications about system-wide events
- Full notification management access

## 🔄 Real-Time Updates

The bell icon automatically polls for new notifications every **30 seconds**, ensuring users stay up-to-date without manually refreshing.

## 🚀 Future Enhancements

### Planned Features
1. **Email Notifications** - Send email alerts for critical events
2. **Deadline Cron Job** - Automated reminders 24h before task deadlines
3. **Push Notifications** - Browser push for real-time alerts
4. **Notification Preferences** - Users can customize which notifications to receive
5. **In-App Sounds** - Audio alerts for new notifications
6. **Read Receipts** - Track when notifications are viewed

## 📝 Testing the System

### Test Scenarios

1. **Task Creation**
   - Admin/Mentor: Create a new task for an intern
   - Intern: Check bell icon for "New Task Assigned" notification

2. **Task Status Update**
   - Intern: Update task status to "In Progress"
   - Mentor: Check for "Task Status Updated" notification
   - Intern: Mentor changes status to "Completed"
   - Intern: Check for completion notification

3. **Feedback**
   - Mentor: Submit feedback for an intern
   - Intern: Check for "New Feedback Received" notification

4. **Mentor Assignment**
   - Admin: Assign mentor to intern via Admin Settings
   - Both users: Check for assignment notifications

5. **Announcements**
   - Admin: Send announcement via Notifications page
   - Recipients: Check bell icon for announcement

## 🛠️ Configuration

All notifications are stored in MongoDB and can be:
- Filtered by type, priority, or recipient
- Marked as read/unread
- Deleted individually
- Scheduled for future delivery (admin only)
- Set with expiration dates

## 📚 API Endpoints

- `GET /api/notifications` - Get user's notifications
- `GET /api/notifications/all` - Get all notifications (admin)
- `POST /api/notifications` - Create notification (admin)
- `POST /api/notifications/:id/read` - Mark as read
- `DELETE /api/notifications/:id` - Delete notification

---

**Last Updated**: January 21, 2026  
**Version**: 1.0.0
