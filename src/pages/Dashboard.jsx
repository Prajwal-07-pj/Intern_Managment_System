import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { tasksAPI, feedbackAPI, usersAPI } from '../services/api';
import { 
  CheckCircle, Clock, AlertTriangle, ListTodo, Target, 
  MessageSquare, Calendar, Activity, TrendingUp, Star,
  Flag, FileText, User, Bell, BarChart3, Award, Zap,
  ArrowRight, CheckCircle2, Send, Download, Briefcase, LogOut,
  Search, X, Camera, Lock, Mail, Phone, MapPin, GraduationCap,
  PieChart, ClipboardList, Moon, Sun
} from 'lucide-react';

export default function Dashboard() {
  const { user, logout, login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [taskStatusFilter, setTaskStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaskDetail, setSelectedTaskDetail] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState([]);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const fileInputRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const [profileData, setProfileData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    department: 'Engineering',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setUploadingPicture(true);
      const formData = new FormData();
      formData.append('profilePicture', file);

      const response = await usersAPI.updateProfile(user._id, formData);
      
      // Update user context with new profile picture
      login({ ...user, profilePicture: response.data.profilePicture });
      
      alert('Profile picture updated successfully!');
    } catch (err) {
      console.error('Error uploading profile picture:', err);
      alert('Failed to upload profile picture. Please try again.');
    } finally {
      setUploadingPicture(false);
    }
  };

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
    fetchFeedback();
    
    // Refresh data when page becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchTasks();
        fetchFeedback();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await tasksAPI.getMyTasks();
      setTasks(response.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedback = async () => {
    try {
      if (user?._id) {
        const response = await feedbackAPI.getByIntern(user._id);
        setFeedback(response.data || []);
      }
    } catch (err) {
      console.error('Error fetching feedback:', err);
    }
  };

  const fetchNotifications = async () => {
    try {
      // TODO: Replace with real API call when backend is ready
      // const response = await notificationsAPI.getMyNotifications();
      // setNotifications(response.data || []);
      
      // Generate notifications based on tasks and feedback
      const generatedNotifications = [];
      
      // Check if there are any new tasks (task added notification)
      if (tasks.length > 0) {
        tasks.forEach((task) => {
          // If task was recently created (within last 24 hours)
          if (task.createdAt) {
            const createdTime = new Date(task.createdAt);
            const now = new Date();
            const hoursDiff = (now - createdTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 24 && !task.notificationSeen) {
              generatedNotifications.push({
                id: `task-add-${task._id}`,
                type: 'task_assigned',
                message: `New task assigned: ${task.title}`,
                timestamp: createdTime,
                read: false,
                icon: '📋'
              });
            }
          }
        });
      }
      
      // Check if mentor provided feedback
      if (feedback.length > 0) {
        feedback.forEach((fb) => {
          if (fb.createdAt) {
            const createdTime = new Date(fb.createdAt);
            const now = new Date();
            const hoursDiff = (now - createdTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 72 && !fb.notificationSeen) {
              generatedNotifications.push({
                id: `feedback-${fb._id}`,
                type: 'feedback_received',
                message: `Your mentor provided feedback on \"${fb.task?.title || 'a task'}\"`,
                timestamp: createdTime,
                read: false,
                icon: '💬'
              });
            }
          }
        });
      }
      
      // Sort by timestamp (newest first)
      generatedNotifications.sort((a, b) => b.timestamp - a.timestamp);
      setNotifications(generatedNotifications);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [tasks, feedback]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Summary Stats
  const summaryStats = [
    { label: 'Total Tasks', value: String(tasks.length), icon: ListTodo, color: 'bg-gradient-to-br from-blue-500 to-blue-600', textColor: 'text-blue-600', trend: 'No data' },
    { label: 'Completed', value: String(tasks.filter(t => t.status === 'Completed').length), icon: CheckCircle, color: 'bg-gradient-to-br from-green-500 to-green-600', textColor: 'text-green-600', trend: 'No data' },
    { label: 'In Progress', value: String(tasks.filter(t => t.status === 'In Progress').length), icon: Zap, color: 'bg-gradient-to-br from-orange-500 to-orange-600', textColor: 'text-orange-600', trend: 'No data' },
    { label: 'Overdue', value: '0', icon: AlertTriangle, color: 'bg-gradient-to-br from-red-500 to-red-600', textColor: 'text-red-600', trend: 'No data' },
  ];

  // Task Completion Data
  const allTasks = tasks;

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'}`}>
      {/* Top Navbar */}
      <nav className={`sticky top-0 z-40 border-b shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Intern Portal</p>
              <span className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Intern Management System</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 transition ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-blue-600'}`}
              >
                <Bell className="w-5 h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              
              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className={`absolute right-0 mt-2 w-96 rounded-xl shadow-2xl border z-50 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
                  <div className={`px-4 py-3 border-b ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                    <div className="flex items-center justify-between">
                      <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Notifications</h3>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-semibold">
                        {notifications.filter(n => !n.read).length} new
                      </span>
                    </div>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell className={`w-12 h-12 mx-auto mb-2 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No notifications</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id}
                          className={`px-4 py-3 border-b transition cursor-pointer ${
                            isDark ? 'border-white/10 hover:bg-slate-700' : 'border-gray-100 hover:bg-blue-50'
                          } ${!notif.read ? (isDark ? 'bg-slate-700/50' : 'bg-blue-50/50') : ''}`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-2xl">{notif.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                {notif.message}
                              </p>
                              <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                {notif.timestamp.toLocaleTimeString('en-US', { 
                                  hour: '2-digit', 
                                  minute: '2-digit',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                            {!notif.read && (
                              <span className="w-2 h-2 bg-blue-600 rounded-full mt-2"></span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className={`px-4 py-3 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                    <button 
                      onClick={() => navigate('/notifications')}
                      className="text-xs text-blue-600 hover:text-blue-700 font-semibold w-full text-center"
                    >
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="text-right mr-3 hidden sm:block">
              <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.name || 'Intern'}</p>
              <p className="text-xs text-gray-400">{user?.email || 'intern@example.com'}</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition ${isDark ? 'text-gray-400 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-100'}`}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={handleLogout}
              className={`p-2 rounded-lg transition ${isDark ? 'text-gray-400 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Welcome Header */}
          <div className="mb-8">
            <h1 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Welcome back, {user?.name || 'Intern'}!
            </h1>
            <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Track your progress, complete tasks, and grow your skills</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {summaryStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={`${stat.label}-${idx}`} className={`border rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center shadow-md`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{stat.trend}</span>
                  </div>
                  <p className={`text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</p>
                  <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
                </div>
              );
            })}
          </div>

          {/* Main Grid - Tasks and Profile */}
          <div className="grid lg:grid-cols-4 gap-6 mb-8">
            {/* Left Column - Detailed Tasks Table */}
            <div className="lg:col-span-3 space-y-8">
              {/* Detailed Task Management Section */}
              <div className={`border rounded-2xl shadow-sm overflow-hidden ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
                <div className={`px-6 py-5 border-b ${isDark ? 'border-white/10 bg-slate-700/50' : 'border-gray-200 bg-gradient-to-r from-blue-50 to-white'}`}>
                  <h2 className={`text-xl font-bold flex items-center space-x-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <ListTodo className="w-5 h-5 text-blue-600" />
                    <span>My Assigned Tasks</span>
                  </h2>
                  <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Track all tasks assigned to you with detailed progress and deadlines</p>
                </div>
                <div className="p-6 space-y-4">
                  {/* Search Bar */}
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search tasks by title, description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-700 border-white/10 text-white placeholder-gray-500' : 'border-gray-300 text-gray-900 placeholder-gray-400'}`}
                    />
                  </div>

                  {/* Filter Buttons - Status */}
                  <div className="flex flex-wrap gap-2">
                    {['all', 'not-started', 'in-progress', 'completed'].map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setTaskStatusFilter(filter)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition ${
                          taskStatusFilter === filter
                            ? filter === 'not-started' ? 'bg-gray-600 text-white' :
                              filter === 'in-progress' ? 'bg-orange-600 text-white' :
                              filter === 'completed' ? 'bg-green-600 text-white' :
                              'bg-blue-600 text-white'
                            : isDark ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {filter === 'all' ? 'All Tasks' : 
                         filter === 'not-started' ? 'Not Started' :
                         filter === 'in-progress' ? 'In Progress' :
                         'Completed'}
                      </button>
                    ))}
                  </div>

                  {/* Filter Buttons - Priority */}
                  <div className="flex flex-wrap gap-2">
                    {['all', 'High', 'Medium', 'Low'].map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setPriorityFilter(filter)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition ${
                          priorityFilter === filter
                            ? filter === 'High' ? 'bg-red-600 text-white' :
                              filter === 'Medium' ? 'bg-yellow-600 text-white' :
                              filter === 'Low' ? 'bg-blue-600 text-white' :
                              'bg-purple-600 text-white'
                            : isDark ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {filter === 'all' ? 'All Priority' : filter}
                      </button>
                    ))}
                  </div>

                  {/* Tasks Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className={`border-b ${isDark ? 'border-white/10 bg-slate-700' : 'border-gray-200 bg-gray-50'}`}>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Task</th>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Priority</th>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</th>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Progress</th>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Start Date</th>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Deadline</th>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Mentor</th>
                          <th className={`px-4 py-3 text-left text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allTasks
                          .filter(task => {
                            const matchesStatus = taskStatusFilter === 'all' || task.status === (taskStatusFilter === 'not-started' ? 'Not Started' : taskStatusFilter === 'in-progress' ? 'In Progress' : 'Completed');
                            const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
                            const matchesSearch = searchQuery === '' || 
                              task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              task.mentor.toLowerCase().includes(searchQuery.toLowerCase());
                            return matchesStatus && matchesPriority && matchesSearch;
                          })
                          .map((task) => (
                            <tr key={task._id || task.id} onClick={() => setSelectedTaskDetail(task)} className={`border-b transition cursor-pointer ${isDark ? 'border-white/10 hover:bg-slate-700' : 'border-gray-100 hover:bg-blue-50/50'}`}>
                              <td className={`px-4 py-3 text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{task.title}</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${
                                  task.priority === 'High' ? 'bg-red-100 text-red-700' :
                                  task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-blue-100 text-blue-700'
                                }`}>
                                  {task.priority}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-1 rounded text-xs font-bold flex items-center space-x-1 w-fit ${
                                  task.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                  task.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {task.status === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
                                  {task.status === 'In Progress' && <Activity className="w-3 h-3" />}
                                  {task.status === 'Not Started' && <Clock className="w-3 h-3" />}
                                  <span>{task.status}</span>
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center space-x-2 w-24">
                                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                      className={`h-2 transition-all ${
                                        task.progress === 100 ? 'bg-green-500' :
                                        task.progress >= 50 ? 'bg-orange-500' : 'bg-blue-500'
                                      }`}
                                      style={{ width: `${task.progress}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-gray-700">{task.progress}%</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {new Date(task.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">{task.mentor}</td>
                              <td className="px-4 py-3 text-center">
                                <button className="text-blue-600 hover:text-blue-700 font-semibold text-xs">View</button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Task Detail Modal */}
              {selectedTaskDetail && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                  <div className={`rounded-2xl shadow-2xl max-w-2xl w-full max-h-96 overflow-y-auto ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                    {/* Modal Header */}
                    <div className={`sticky top-0 px-6 py-5 border-b flex items-center justify-between ${isDark ? 'bg-slate-700 border-white/10' : 'bg-gradient-to-r from-blue-50 to-white border-gray-200'}`}>
                      <div>
                        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{selectedTaskDetail.title}</h2>
                        <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Task ID: #{selectedTaskDetail.id}</p>
                      </div>
                      <button onClick={() => setSelectedTaskDetail(null)} className={`p-2 rounded-lg transition ${isDark ? 'hover:bg-slate-600' : 'hover:bg-gray-200'}`}>
                        <X className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} />
                      </button>
                    </div>

                    {/* Modal Content */}
                    <div className="p-6 space-y-6">
                      {/* Description */}
                      <div>
                        <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Description</h3>
                        <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{selectedTaskDetail.description}</p>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className={`text-xs uppercase tracking-wide font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Priority</p>
                          <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold ${
                            selectedTaskDetail.priority === 'High' ? 'bg-red-100 text-red-700' :
                            selectedTaskDetail.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {selectedTaskDetail.priority}
                          </span>
                        </div>
                        <div>
                          <p className={`text-xs uppercase tracking-wide font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Status</p>
                          <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-lg text-sm font-bold ${
                            selectedTaskDetail.status === 'Completed' ? 'bg-green-100 text-green-700' :
                            selectedTaskDetail.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {selectedTaskDetail.status === 'Completed' && <CheckCircle2 className="w-4 h-4" />}
                            {selectedTaskDetail.status === 'In Progress' && <Activity className="w-4 h-4" />}
                            {selectedTaskDetail.status === 'Not Started' && <Clock className="w-4 h-4" />}
                            <span>{selectedTaskDetail.status}</span>
                          </span>
                        </div>
                        <div>
                          <p className={`text-xs uppercase tracking-wide font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Assigned By</p>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{selectedTaskDetail.mentor}</p>
                        </div>
                        <div>
                          <p className={`text-xs uppercase tracking-wide font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Department</p>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{selectedTaskDetail.department}</p>
                        </div>
                      </div>

                      {/* Progress Tracking */}
                      <div>
                        <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Progress</h3>
                        <div className="mb-3">
                          <div className="flex items-center justify-between mb-2">
                            <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Completion: {selectedTaskDetail.progress}%</p>
                          </div>
                          <div className={`h-3 rounded-full overflow-hidden ${isDark ? 'bg-slate-700' : 'bg-gray-200'}`}>
                            <div
                              className={`h-3 transition-all ${
                                selectedTaskDetail.progress === 100 ? 'bg-green-500' :
                                selectedTaskDetail.progress >= 50 ? 'bg-orange-500' : 'bg-blue-500'
                              }`}
                              style={{ width: `${selectedTaskDetail.progress}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          {[0, 25, 50, 75, 100].map((percent) => (
                            <button
                              key={percent}
                              className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                                selectedTaskDetail.progress === percent
                                  ? 'bg-blue-600 text-white'
                                  : isDark ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                            >
                              {percent}%
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Dates */}
                      <div className={`grid grid-cols-2 gap-4 pt-4 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                        <div>
                          <p className={`text-xs uppercase tracking-wide font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Start Date</p>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{new Date(selectedTaskDetail.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                        <div>
                          <p className={`text-xs uppercase tracking-wide font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Due Date</p>
                          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{new Date(selectedTaskDetail.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {/* Weekly Report Chart */}
              <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-white">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                    <PieChart className="w-5 h-5 text-purple-600" />
                    <span>Weekly Report</span>
                  </h2>
                  <p className="text-gray-600 text-sm mt-1">Task completion overview</p>
                </div>
                <div className="p-6">
                  <div className="flex flex-col items-center justify-center">
                    {/* Pie Chart */}
                    <div className="relative w-48 h-48 mb-6">
                      <svg className="transform -rotate-90" width="192" height="192">
                        {/* Background circle */}
                        <circle
                          cx="96"
                          cy="96"
                          r="80"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="16"
                        />
                        {/* Completed tasks arc */}
                        <circle
                          cx="96"
                          cy="96"
                          r="80"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="16"
                          strokeDasharray={`${2 * Math.PI * 80}`}
                          strokeDashoffset={`${2 * Math.PI * 80 * (1 - (allTasks.filter(t => t.status === 'Completed').length / allTasks.length))}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      {/* Center text */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-3xl font-bold text-gray-900">
                          {Math.round((allTasks.filter(t => t.status === 'Completed').length / allTasks.length) * 100)}%
                        </p>
                        <p className="text-sm text-gray-600">Complete</p>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-4 w-full">
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200 text-center">
                        <ClipboardList className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-blue-600">{allTasks.length}</p>
                        <p className="text-xs text-gray-600 font-medium">Total Tasks</p>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 text-center">
                        <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-green-600">{allTasks.filter(t => t.status === 'Completed').length}</p>
                        <p className="text-xs text-gray-600 font-medium">Completed</p>
                      </div>
                      <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-4 border border-orange-200 text-center">
                        <Clock className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-orange-600">{allTasks.length - allTasks.filter(t => t.status === 'Completed').length}</p>
                        <p className="text-xs text-gray-600 font-medium">Remaining</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Profile Section */}
            <div className="space-y-6">
              {/* Profile Card */}
              <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                {/* Profile Header Background */}
                <div className="h-24 bg-gradient-to-r from-blue-500 to-blue-600"></div>

                <div className="px-6 pb-6">
                  {/* Profile Picture */}
                  <div className="flex justify-center -mt-16 mb-4">
                    <div className="relative">
                      <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                        <span className="text-white text-4xl font-bold">
                          {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </span>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePictureUpload}
                        className="hidden"
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPicture}
                        className={`absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg transition ${
                          uploadingPicture ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        title="Upload profile picture"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Profile Info */}
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900">{profileData.fullName}</h2>
                    <p className="text-gray-600 text-sm">{profileData.department}</p>
                    <p className="text-gray-500 text-xs mt-1">Intern ID: #INT-2026-451</p>
                  </div>

                  {/* Info Grid */}
                  <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <Mail className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Email</p>
                        <p className="text-sm text-gray-900">{profileData.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Phone className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Phone</p>
                        <p className="text-sm text-gray-900">{profileData.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Location</p>
                        <p className="text-sm text-gray-900">{profileData.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <GraduationCap className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Department</p>
                        <p className="text-sm text-gray-900">{profileData.department}</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <button
                      onClick={() => setShowProfileEdit(true)}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition"
                    >
                      Edit Profile
                    </button>
                    <button className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg font-semibold text-sm transition">
                      Change Password
                    </button>
                  </div>
                </div>
              </div>

              {/* Mentor Feedback Section */}
              <div className={`border rounded-2xl shadow-sm overflow-hidden ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
                <div className={`px-6 py-4 border-b ${isDark ? 'border-white/10 bg-slate-700/50' : 'border-gray-200 bg-gradient-to-r from-blue-50 to-white'}`}>
                  <h2 className={`text-lg font-bold flex items-center space-x-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    <span>Mentor Feedback</span>
                  </h2>
                  <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    View feedback from your mentor
                  </p>
                </div>
                
                <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                  {feedback.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className={`w-12 h-12 mx-auto mb-3 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No feedback yet</p>
                      <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Your mentor will provide feedback on your tasks</p>
                    </div>
                  ) : (
                    feedback.map((fb) => (
                      <div 
                        key={fb._id} 
                        className={`border rounded-lg p-4 transition ${isDark ? 'border-white/10 bg-slate-700 hover:bg-slate-600' : 'border-gray-200 bg-gray-50 hover:bg-blue-50'}`}
                      >
                        {/* Feedback Header */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                              {fb.mentor?.name?.[0]?.toUpperCase() || 'M'}
                            </div>
                            <div>
                              <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                {fb.mentor?.name || 'Mentor'}
                              </p>
                              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                {new Date(fb.createdAt).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                          {/* Rating Stars */}
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < fb.rating 
                                    ? 'fill-yellow-400 text-yellow-400' 
                                    : isDark ? 'text-gray-600' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Task Title */}
                        {fb.task && (
                          <div className="mb-2">
                            <span className={`text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                              Task: 
                            </span>
                            <span className={`text-xs ml-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                              {fb.task.title}
                            </span>
                          </div>
                        )}

                        {/* Feedback Comment */}
                        {fb.comment && (
                          <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {fb.comment}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Edit Profile Modal */}
              {showProfileEdit && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-96 overflow-y-auto">
                    {/* Modal Header */}
                    <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-white px-6 py-5 border-b border-gray-200 flex items-center justify-between">
                      <h2 className="text-xl font-bold text-gray-900">Edit Profile</h2>
                      <button onClick={() => setShowProfileEdit(false)} className="p-2 hover:bg-gray-200 rounded-lg transition">
                        <X className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>

                    {/* Modal Content */}
                    <form className="p-6 space-y-4">
                      {/* Full Name */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Full Name</label>
                        <input
                          type="text"
                          value={profileData.fullName}
                          onChange={(e) => setProfileData({...profileData, fullName: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Email</label>
                        <input
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Phone</label>
                        <input
                          type="tel"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Location */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Location</label>
                        <input
                          type="text"
                          value={profileData.location}
                          onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Separator */}
                      <div className="pt-2 border-t border-gray-200">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Change Password</h3>
                      </div>

                      {/* Current Password */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-1">
                          <Lock className="w-4 h-4" />
                          <span>Current Password</span>
                        </label>
                        <input
                          type="password"
                          value={profileData.currentPassword}
                          onChange={(e) => setProfileData({...profileData, currentPassword: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* New Password */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-1">
                          <Lock className="w-4 h-4" />
                          <span>New Password</span>
                        </label>
                        <input
                          type="password"
                          value={profileData.newPassword}
                          onChange={(e) => setProfileData({...profileData, newPassword: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-1">
                          <Lock className="w-4 h-4" />
                          <span>Confirm Password</span>
                        </label>
                        <input
                          type="password"
                          value={profileData.confirmPassword}
                          onChange={(e) => setProfileData({...profileData, confirmPassword: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => setShowProfileEdit(false)}
                          className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg font-semibold text-sm transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition"
                        >
                          Save Changes
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
    </div>
  );
}
