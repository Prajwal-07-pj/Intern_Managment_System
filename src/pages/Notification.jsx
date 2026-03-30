import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI, usersAPI } from '../services/api';
import {
  Bell, Send, Plus, X, ArrowLeft, Filter, Search,
  AlertCircle, CheckCircle2, Info, Megaphone, Calendar,
  Users, User, Clock, Trash2, Eye, EyeOff, Star,
  TrendingUp, AlertTriangle, Zap, Target, Mail
} from 'lucide-react';

export default function Notification() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const [notifications, setNotifications] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ total: 0, sent: 0, scheduled: 0, draft: 0 });

  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'announcement',
    priority: 'normal',
    recipients: 'all',
    specificUsers: [],
    scheduledFor: '',
    expiresAt: '',
  });

  useEffect(() => {
    fetchNotifications();
    if (isAdmin) {
      fetchStats();
      fetchUsers();
    }
  }, [isAdmin]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const endpoint = isAdmin ? notificationsAPI.getAllAdmin() : notificationsAPI.getAll();
      const response = await endpoint;
      setNotifications(response.data || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await notificationsAPI.getStats();
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const [internsRes, mentorsRes] = await Promise.all([
        usersAPI.getInterns(),
        usersAPI.getMentors(),
      ]);
      setAllUsers([...(internsRes.data || []), ...(mentorsRes.data || [])]);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();

    if (!newNotification.title || !newNotification.message) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await notificationsAPI.create(newNotification);
      alert('Notification sent successfully!');
      setShowCreateModal(false);
      setNewNotification({
        title: '',
        message: '',
        type: 'announcement',
        priority: 'normal',
        recipients: 'all',
        specificUsers: [],
        scheduledFor: '',
        expiresAt: '',
      });
      fetchNotifications();
      if (isAdmin) fetchStats();
    } catch (err) {
      console.error('Error creating notification:', err);
      alert('Failed to send notification. Please try again.');
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id);
      fetchNotifications();
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) return;

    try {
      await notificationsAPI.delete(id);
      alert('Notification deleted successfully');
      fetchNotifications();
      if (isAdmin) fetchStats();
    } catch (err) {
      console.error('Error deleting notification:', err);
      alert('Failed to delete notification');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'announcement': return Megaphone;
      case 'reminder': return Clock;
      case 'alert': return AlertCircle;
      case 'update': return Info;
      case 'success': return CheckCircle2;
      default: return Bell;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'announcement': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'reminder': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'alert': return 'bg-red-100 text-red-700 border-red-200';
      case 'update': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'success': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      urgent: { color: 'bg-red-500', icon: AlertTriangle, text: 'Urgent' },
      high: { color: 'bg-orange-500', icon: TrendingUp, text: 'High' },
      normal: { color: 'bg-blue-500', icon: Info, text: 'Normal' },
      low: { color: 'bg-gray-500', icon: Target, text: 'Low' },
    };
    return badges[priority] || badges.normal;
  };

  const filteredNotifications = notifications.filter((notif) => {
    const matchesType = filterType === 'all' || notif.type === filterType;
    const matchesPriority = filterPriority === 'all' || notif.priority === filterPriority;
    const matchesSearch = searchQuery === '' ||
      notif.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notif.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesPriority && matchesSearch;
  });

  const isRead = (notification) => {
    return notification.readBy?.some(r => r.user === user?._id);
  };

  // Predefined templates
  const templates = [
    {
      name: 'Welcome Message',
      title: 'Welcome to the Team!',
      message: 'We are excited to have you join our internship program. Please check your dashboard for assigned tasks.',
      type: 'announcement',
      priority: 'normal',
    },
    {
      name: 'Task Reminder',
      title: 'Task Deadline Approaching',
      message: 'This is a reminder that you have tasks due soon. Please review your task list and submit your work on time.',
      type: 'reminder',
      priority: 'high',
    },
    {
      name: 'Meeting Announcement',
      title: 'Team Meeting Scheduled',
      message: 'A team meeting has been scheduled for this week. Please check your calendar and mark your attendance.',
      type: 'announcement',
      priority: 'normal',
    },
    {
      name: 'Urgent Alert',
      title: 'Important System Update',
      message: 'The system will undergo maintenance. Please save your work and logout before the scheduled time.',
      type: 'alert',
      priority: 'urgent',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
                <p className="text-xs text-gray-600">Stay updated with announcements</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {isAdmin && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>New Notification</span>
              </button>
            )}
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Stats Cards (Admin Only) */}
        {isAdmin && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Bell className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 font-medium">Total Notifications</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                  <Send className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 font-medium">Sent</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.sent}</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 font-medium">Scheduled</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.scheduled}</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 font-medium">Drafts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.draft}</p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center space-x-3">
              {/* Type Filter */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="announcement">Announcements</option>
                <option value="reminder">Reminders</option>
                <option value="alert">Alerts</option>
                <option value="update">Updates</option>
                <option value="success">Success</option>
              </select>

              {/* Priority Filter */}
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg font-medium mb-2">No notifications found</p>
              <p className="text-gray-400 text-sm">
                {isAdmin ? 'Create your first notification to get started' : 'Check back later for updates'}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const TypeIcon = getTypeIcon(notification.type);
              const priorityBadge = getPriorityBadge(notification.priority);
              const PriorityIcon = priorityBadge.icon;
              const read = isRead(notification);

              return (
                <div
                  key={notification._id}
                  className={`bg-white border-2 rounded-2xl p-6 shadow-sm hover:shadow-lg transition ${
                    read ? 'border-gray-200' : 'border-blue-300 bg-blue-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4 flex-1">
                      {/* Type Icon */}
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 ${getTypeColor(notification.type)}`}>
                        <TypeIcon className="w-6 h-6" />
                      </div>

                      <div className="flex-1">
                        {/* Title and Priority */}
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{notification.title}</h3>
                          <div className={`${priorityBadge.color} text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1`}>
                            <PriorityIcon className="w-3 h-3" />
                            <span>{priorityBadge.text}</span>
                          </div>
                          {!read && (
                            <span className="bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-bold">
                              NEW
                            </span>
                          )}
                        </div>

                        {/* Message */}
                        <p className="text-gray-700 mb-3">{notification.message}</p>

                        {/* Meta Info */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center space-x-1">
                            <User className="w-4 h-4" />
                            <span>From: {notification.sentBy?.name || 'Admin'}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Users className="w-4 h-4" />
                            <span>To: {notification.recipients === 'all' ? 'Everyone' : notification.recipients}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{new Date(notification.createdAt).toLocaleString()}</span>
                          </span>
                          {notification.readBy?.length > 0 && isAdmin && (
                            <span className="flex items-center space-x-1">
                              <Eye className="w-4 h-4" />
                              <span>{notification.readBy.length} read</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      {!read && !isAdmin && (
                        <button
                          onClick={() => handleMarkAsRead(notification._id)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                          title="Mark as read"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(notification._id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Create Notification Modal */}
      {showCreateModal && isAdmin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white sticky top-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                    <Bell className="w-6 h-6 text-blue-600" />
                    <span>Create Notification</span>
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">Send announcements to your team</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <form onSubmit={handleCreateNotification} className="p-6 space-y-6">
              {/* Templates */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Quick Templates
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {templates.map((template, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setNewNotification({
                        ...newNotification,
                        title: template.title,
                        message: template.message,
                        type: template.type,
                        priority: template.priority,
                      })}
                      className="p-3 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left"
                    >
                      <p className="font-semibold text-sm text-gray-900">{template.name}</p>
                      <p className="text-xs text-gray-600 mt-1">{template.type}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={newNotification.title}
                  onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
                  placeholder="Enter notification title..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Message *
                </label>
                <textarea
                  value={newNotification.message}
                  onChange={(e) => setNewNotification({ ...newNotification, message: e.target.value })}
                  placeholder="Enter notification message..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  required
                />
              </div>

              {/* Type and Priority */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Type
                  </label>
                  <select
                    value={newNotification.type}
                    onChange={(e) => setNewNotification({ ...newNotification, type: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="announcement">Announcement</option>
                    <option value="reminder">Reminder</option>
                    <option value="alert">Alert</option>
                    <option value="update">Update</option>
                    <option value="success">Success</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Priority
                  </label>
                  <select
                    value={newNotification.priority}
                    onChange={(e) => setNewNotification({ ...newNotification, priority: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Recipients */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Send To
                </label>
                <select
                  value={newNotification.recipients}
                  onChange={(e) => setNewNotification({ ...newNotification, recipients: e.target.value, specificUsers: [] })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Everyone</option>
                  <option value="interns">All Interns</option>
                  <option value="mentors">All Mentors</option>
                  <option value="admins">All Admins</option>
                  <option value="specific">Specific Users</option>
                </select>
              </div>

              {/* Specific Users Selection */}
              {newNotification.recipients === 'specific' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Select Users
                  </label>
                  <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg">
                    {allUsers.map((usr) => (
                      <label
                        key={usr._id}
                        className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={newNotification.specificUsers.includes(usr._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewNotification({
                                ...newNotification,
                                specificUsers: [...newNotification.specificUsers, usr._id]
                              });
                            } else {
                              setNewNotification({
                                ...newNotification,
                                specificUsers: newNotification.specificUsers.filter(id => id !== usr._id)
                              });
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                            {usr.name[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{usr.name}</p>
                            <p className="text-xs text-gray-500">{usr.email}</p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Schedule and Expiry */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>Schedule For (Optional)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={newNotification.scheduledFor}
                    onChange={(e) => setNewNotification({ ...newNotification, scheduledFor: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>Expires At (Optional)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={newNotification.expiresAt}
                    onChange={(e) => setNewNotification({ ...newNotification, expiresAt: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center space-x-2"
                >
                  <Send className="w-5 h-5" />
                  <span>Send Notification</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
