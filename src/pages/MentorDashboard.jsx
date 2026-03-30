import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI, tasksAPI, feedbackAPI } from '../services/api';
import {
  Briefcase,
  Users,
  Award,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  ThumbsUp,
  MessageSquare,
  Bell,
  X,
  Mail,
  Phone,
  MapPin,
  Plus,
  Calendar,
  LogOut,
  Trash2,
} from 'lucide-react';

export default function MentorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [selectedTaskDetail, setSelectedTaskDetail] = useState(null);
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);
  const [showCheckinModal, setShowCheckinModal] = useState(false);
  const [checkinForm, setCheckinForm] = useState({
    internId: 1,
    date: '',
    time: '',
    notes: '',
    reminder: true,
  });
  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'Medium',
    status: 'Not Started',
    progress: 0,
    startDate: '',
    dueDate: '',
    description: '',
  });

  const [interns, setInterns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Fetch mentor's data on mount
  useEffect(() => {
    fetchMentorData();
  }, [user]);

  const fetchMentorData = async () => {
    try {
      setLoading(true);
      if (user?._id) {
        // Fetch current mentor's data to get assigned interns
        const mentorsRes = await usersAPI.getMentors();
        const currentMentor = mentorsRes.data.find(m => m._id === user._id);
        
        if (currentMentor?.assignedInterns) {
          setInterns(currentMentor.assignedInterns);
        }
      }
      
      // Fetch all tasks
      const tasksRes = await tasksAPI.getAll();
      setTasks(tasksRes.data || []);
      
      // Fetch feedback
      const feedbackRes = await feedbackAPI.getAll();
      setFeedback(feedbackRes.data || []);
    } catch (err) {
      console.error('Error fetching mentor data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      // TODO: Replace with real API call when backend is ready
      // const response = await notificationsAPI.getMentorNotifications();
      // setNotifications(response.data || []);
      
      // Generate notifications for task events related to this mentor
      const generatedNotifications = [];
      
      // Check for tasks created/updated by this mentor
      if (tasks.length > 0) {
        tasks.forEach((task) => {
          // Task was recently created by this mentor
          if (task.createdAt && task.mentor === user?.name) {
            const createdTime = new Date(task.createdAt);
            const now = new Date();
            const hoursDiff = (now - createdTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 24) {
              generatedNotifications.push({
                id: `task-create-${task._id}`,
                type: 'task_created',
                message: `You created task: ${task.title}`,
                timestamp: createdTime,
                read: false,
                icon: '✅'
              });
            }
          }
          
          // Task completion update
          if (task.status === 'Completed' && task.mentor === user?.name) {
            if (task.completedAt) {
              const completedTime = new Date(task.completedAt);
              const now = new Date();
              const hoursDiff = (now - completedTime) / (1000 * 60 * 60);
              
              if (hoursDiff < 48) {
                generatedNotifications.push({
                  id: `task-completed-${task._id}`,
                  type: 'task_completed',
                  message: `${task.assignedTo || 'An intern'} completed: ${task.title}`,
                  timestamp: completedTime,
                  read: false,
                  icon: '🎉'
                });
              }
            }
          }
        });
      }
      
      // Check for feedback submissions
      if (feedback.length > 0) {
        feedback.forEach((fb) => {
          if (fb.createdAt && fb.mentor === user?.name) {
            const createdTime = new Date(fb.createdAt);
            const now = new Date();
            const hoursDiff = (now - createdTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 72) {
              generatedNotifications.push({
                id: `feedback-given-${fb._id}`,
                type: 'feedback_given',
                message: `You provided feedback on ${fb.task?.title || 'a task'}`,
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

  const summaryStats = [];

  const taskOverview = [];

  // const [interns, setInterns] = useState([]);

  const handleCheckinSubmit = (e) => {
    e.preventDefault();
    const internName = interns.find((i) => i.id === Number(checkinForm.internId))?.name || 'Intern';
    alert(`Scheduled check-in with ${internName} on ${checkinForm.date} at ${checkinForm.time}`);
    setShowCheckinModal(false);
    setCheckinForm({ internId: 1, date: '', time: '', notes: '', reminder: true });
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    
    if (!newFeedback.internId || !selectedTaskForFeedback) {
      alert('Please select an intern and task');
      return;
    }

    try {
      await feedbackAPI.create({
        intern: newFeedback.internId,
        task: selectedTaskForFeedback,
        rating: Number(newFeedback.rating),
        comment: newFeedback.feedback,
      });
      
      alert('Feedback submitted successfully!');
      setShowFeedbackModal(false);
      setNewFeedback({ internId: '', task: '', feedback: '', rating: 5 });
      setSelectedTaskForFeedback(null);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      alert('Failed to submit feedback. Please try again.');
    }
  };

  const [recentFeedback, setRecentFeedback] = useState([]);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedTaskForFeedback, setSelectedTaskForFeedback] = useState(null);
  const [newFeedback, setNewFeedback] = useState({
    internId: '',
    task: '',
    feedback: '',
    rating: 5,
  });

  const blockedInterns = [];

  const handleSelectIntern = (intern) => {
    setSelectedIntern(intern);
    setSelectedTaskDetail(null);
    setShowAddTaskForm(false);
  };

  const handleSelectTask = (task) => setSelectedTaskDetail(task);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!selectedIntern) {
      alert('Please select an intern first');
      return;
    }

    if (!newTask.title) {
      alert('Task title is required');
      return;
    }

    try {
      const taskData = {
        title: newTask.title,
        description: newTask.description || '',
        priority: newTask.priority || 'Medium',
        assignedTo: selectedIntern._id,
        startDate: newTask.startDate || new Date().toISOString().slice(0, 10),
        dueDate: newTask.dueDate || new Date().toISOString().slice(0, 10),
      };

      await tasksAPI.create(taskData);
      
      // Refresh the data
      await fetchMentorData();
      
      setShowAddTaskForm(false);
      setNewTask({ 
        title: '', 
        priority: 'Medium', 
        status: 'Not Started', 
        progress: 0, 
        startDate: '', 
        dueDate: '', 
        description: '' 
      });
      
      alert('Task created successfully!');
    } catch (err) {
      console.error('Error creating task:', err);
      alert('Failed to create task. Please try again.');
    }
  };

  const handleUpdateTaskProgress = async (taskId, progressValue) => {
    const progress = Math.min(100, Math.max(0, Number(progressValue) || 0));
    const derivedStatus = progress === 100 ? 'Completed' : progress > 0 ? 'In Progress' : 'Not Started';

    try {
      // Update task in the database
      await tasksAPI.update(taskId, { 
        progress, 
        status: derivedStatus 
      });

      // Update task in the local tasks list
      setTasks((prev) =>
        prev.map((task) =>
          task._id === taskId ? { ...task, progress, status: derivedStatus } : task
        )
      );

      // Update selected task detail if it matches
      setSelectedTaskDetail((prev) =>
        prev && prev._id === taskId ? { ...prev, progress, status: derivedStatus } : prev
      );

      // Show success message
      console.log('Task progress updated successfully');
    } catch (err) {
      console.error('Error updating task progress:', err);
      alert('Failed to update task progress. Please try again.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await tasksAPI.delete(taskId);
      
      // Remove task from local state
      setTasks((prev) => prev.filter(task => task._id !== taskId));
      
      // Close task detail if it was the deleted task
      if (selectedTaskDetail?._id === taskId) {
        setSelectedTaskDetail(null);
      }
      
      alert('Task deleted successfully!');
    } catch (err) {
      console.error('Error deleting task:', err);
      alert(err.response?.data?.message || 'Failed to delete task. Please try again.');
    }
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === 'Completed').length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const remainingTasks = Math.max(totalTasks - completedTasks, 0);

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50">
      {/* Top nav */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Mentor Console</p>
              <span className="text-xl font-bold text-gray-900">Intern Management System</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:text-blue-600 transition"
              >
                <Bell className="w-5 h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              
              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-gray-900">Notifications</h3>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-semibold">
                        {notifications.filter(n => !n.read).length} new
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Updates from your assigned interns</p>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm text-gray-500">No notifications</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id}
                          className={`px-4 py-3 border-b border-gray-100 hover:bg-blue-50 transition cursor-pointer ${
                            !notif.read ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-2xl">{notif.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">{notif.message}</p>
                              <p className="text-xs text-gray-500 mt-1">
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
                  <div className="px-4 py-3 border-t border-gray-200">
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
              <p className="text-sm font-semibold text-gray-900">{user?.name || 'Mentor'}</p>
              <p className="text-xs text-gray-500">{user?.email || 'mentor@example.com'}</p>
            </div>
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'M'}
            </div>
            <button
              onClick={handleLogout}
              className="ml-3 p-2 text-gray-600 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-100 rounded-full border border-blue-200 text-blue-700 font-medium">
              <Award className="w-4 h-4" />
              <span>Mentor role • Coaching & review</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Mentor Dashboard</h1>
            <p className="text-gray-600">Track your mentees, unblock them quickly, and keep deliverables moving.</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowCheckinModal(true)}
              className="px-5 py-3 bg-white border border-gray-200 text-gray-800 rounded-lg font-semibold hover:border-blue-500 hover:text-blue-600 transition"
            >
              Schedule Check-in
            </button>
            <button
              onClick={() => navigate('/notifications')}
              className="px-5 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center space-x-2"
            >
              <MessageSquare className="w-5 h-5" />
              <span>Send Update</span>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryStats.map((stat, idx) => {
            const Icon = stat.icon;
            const colorClass = stat.color === 'blue' ? 'text-blue-600 bg-blue-50' : stat.color === 'green' ? 'text-green-600 bg-green-50' : 'text-orange-600 bg-orange-50';
            return (
              <div key={idx} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-gray-500">{stat.hint}</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Task Overview */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Task Status Overview</h2>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {taskOverview.map((item, idx) => (
              <div key={idx} className={`${item.bgColor} border border-gray-200 rounded-xl p-5 hover:shadow-md transition`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-sm font-semibold ${item.textColor}`}>{item.status}</span>
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                </div>
                <p className="text-4xl font-bold text-gray-900">{item.count}</p>
                <p className="text-sm text-gray-600 mt-2">tasks</p>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Task Pie */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Weekly snapshot</p>
              <h2 className="text-2xl font-bold text-gray-900">Task Completion Pie</h2>
              <p className="text-sm text-gray-600">Given tasks vs completed tasks this week</p>
            </div>
            <div className="flex items-center space-x-3 bg-blue-50 border border-blue-100 px-4 py-2 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-blue-600" />
              <span className="text-sm font-semibold text-blue-700">{completionRate}% completed</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-1 flex justify-center">
              <svg width="180" height="180" viewBox="0 0 200 200" className="drop-shadow-sm">
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="18"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="18"
                  strokeDasharray={`${2 * Math.PI * 80}`}
                  strokeDashoffset={`${(1 - completionRate / 100) * 2 * Math.PI * 80}`}
                  strokeLinecap="round"
                  transform="rotate(-90 100 100)"
                />
                <text x="100" y="96" textAnchor="middle" className="text-3xl font-bold fill-gray-900">
                  {completionRate}%
                </text>
                <text x="100" y="116" textAnchor="middle" className="text-sm font-semibold fill-gray-500">
                  Completion
                </text>
              </svg>
            </div>

            <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
              <div className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Given Tasks</p>
                  <p className="text-3xl font-bold text-gray-900">{totalTasks}</p>
                  <p className="text-sm text-gray-600">Assigned this week</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
                  {totalTasks}
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Completed</p>
                  <p className="text-3xl font-bold text-gray-900">{completedTasks}</p>
                  <p className="text-sm text-gray-600">Done this week</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 font-bold flex items-center justify-center">
                  {completedTasks}
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Remaining</p>
                  <p className="text-3xl font-bold text-gray-900">{remainingTasks}</p>
                  <p className="text-sm text-gray-600">To be completed</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-700 font-bold flex items-center justify-center">
                  {remainingTasks}
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">On track</p>
                  <p className="text-3xl font-bold text-gray-900">{completionRate >= 70 ? 'Yes' : 'Monitor'}</p>
                  <p className="text-sm text-gray-600">Based on completion rate</p>
                </div>
                <div
                  className={`w-10 h-10 rounded-full font-bold flex items-center justify-center ${
                    completionRate >= 70
                      ? 'bg-green-100 text-green-700'
                      : completionRate >= 40
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {completionRate}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Intern Assignments Table */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-200 bg-linear-to-r from-blue-50 to-white flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                <Users className="w-6 h-6 text-blue-600" />
                <span>Assigned Interns</span>
              </h2>
              <p className="text-gray-600 text-sm mt-1">Overview of interns, workload, completions, and performance</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Intern</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Total Tasks</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Completed</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Performance</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Last Check-in</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {interns.map((intern) => {
                  const internTasks = tasks.filter((task) => task.assignedTo?._id === intern._id);
                  const completedCount = internTasks.filter((t) => t.status === 'Completed').length;
                  const totalCount = internTasks.length || 1;
                  const performance = Math.round((completedCount / totalCount) * 100);

                  return (
                    <tr
                      key={intern._id}
                      className="hover:bg-blue-50/60 transition cursor-pointer"
                      onClick={() => handleSelectIntern(intern)}
                    >
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
                            {intern.name.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div>
                            <p>{intern.name}</p>
                            <p className="text-xs text-gray-500">{intern.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">-</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{totalCount}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{completedCount}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-2 ${performance >= 80 ? 'bg-green-500' : performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                              style={{ width: `${performance}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gray-700">{performance}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          className="px-3 py-1 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectIntern(intern);
                          }}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Intern Detail Modal */}
        {selectedIntern && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-5 border-b border-gray-200 bg-linear-to-r from-blue-50 to-white flex items-center justify-between sticky top-0">
                <div>
                  <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Intern Profile</p>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedIntern.name}</h2>
                  <p className="text-sm text-gray-600">{selectedIntern.role}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedIntern(null);
                    setSelectedTaskDetail(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Profile + Stats */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-blue-700 rounded-full text-white font-bold flex items-center justify-center text-lg">
                        {selectedIntern.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-lg font-bold text-gray-900">{selectedIntern.name}</p>
                        <p className="text-sm text-gray-600">{selectedIntern.department}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-4">{selectedIntern.bio}</p>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Mail className="w-4 h-4 text-blue-600" />
                        <p className="text-sm text-gray-800">{selectedIntern.email}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Phone className="w-4 h-4 text-blue-600" />
                        <p className="text-sm text-gray-800">{selectedIntern.phone}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <MapPin className="w-4 h-4 text-blue-600" />
                        <p className="text-sm text-gray-800">{selectedIntern.location}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <p className="text-sm text-gray-800">Last check-in: {selectedIntern.lastCheckin}</p>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                        <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Total Tasks</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{selectedIntern.totalTasks}</p>
                      </div>
                      <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                        <p className="text-xs uppercase tracking-wide text-green-600 font-semibold">Completed</p>
                        <p className="text-3xl font-bold text-gray-900 mt-1">{selectedIntern.completedTasks}</p>
                      </div>
                      <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
                        <p className="text-xs uppercase tracking-wide text-purple-600 font-semibold">Performance</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-2 ${selectedIntern.performance >= 80 ? 'bg-green-500' : selectedIntern.performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                              style={{ width: `${selectedIntern.performance}%` }}
                            />
                          </div>
                          <span className="text-xl font-bold text-gray-900">{selectedIntern.performance}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Tasks List */}
                    <div className="bg-white border border-gray-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">Tasks</h3>
                          <p className="text-sm text-gray-600">Click any task to see full details</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setShowAddTaskForm((prev) => !prev)}
                            className="px-3 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
                          >
                            <Plus className="w-4 h-4" />
                            <span>{showAddTaskForm ? 'Close Form' : 'Add Task'}</span>
                          </button>
                        </div>
                      </div>

                      {showAddTaskForm && (
                        <form className="grid md:grid-cols-2 gap-4 mb-4 p-4 bg-blue-50 border border-blue-100 rounded-lg" onSubmit={handleAddTask}>
                          <div className="md:col-span-2">
                            <label className="text-sm font-semibold text-gray-900 mb-1 block">Task Title</label>
                            <input
                              type="text"
                              value={newTask.title}
                              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., Implement notifications panel"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-semibold text-gray-900 mb-1 block">Priority</label>
                            <select
                              value={newTask.priority}
                              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option>High</option>
                              <option>Medium</option>
                              <option>Low</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-sm font-semibold text-gray-900 mb-1 block">Status</label>
                            <select
                              value={newTask.status}
                              onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option>Not Started</option>
                              <option>In Progress</option>
                              <option>Completed</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-sm font-semibold text-gray-900 mb-1 block">Start Date</label>
                            <div className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg bg-white">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <input
                                type="date"
                                value={newTask.startDate}
                                onChange={(e) => setNewTask({ ...newTask, startDate: e.target.value })}
                                className="w-full outline-none text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-sm font-semibold text-gray-900 mb-1 block">Due Date</label>
                            <div className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg bg-white">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <input
                                type="date"
                                value={newTask.dueDate}
                                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                className="w-full outline-none text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-sm font-semibold text-gray-900 mb-1 block">Progress (%)</label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={newTask.progress}
                              onChange={(e) => setNewTask({ ...newTask, progress: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="text-sm font-semibold text-gray-900 mb-1 block">Description</label>
                            <textarea
                              rows="3"
                              value={newTask.description}
                              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Key details, requirements, and expected outcome"
                            />
                          </div>
                          <div className="md:col-span-2 flex justify-between">
                            <button
                              type="button"
                              onClick={() => setShowAddTaskForm(false)}
                              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg text-sm font-semibold"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold"
                            >
                              Save Task
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="space-y-3">
                        {tasks.filter((task) => task.assignedTo?._id === selectedIntern._id).map((task) => (
                          <div
                            key={task._id}
                            className="p-3 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50/50 transition cursor-pointer"
                            onClick={() => handleSelectTask(task)}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-semibold text-gray-900">{task.title}</p>
                                <p className="text-xs text-gray-500">{task._id}</p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span
                                  className={`px-2 py-1 rounded text-xs font-semibold ${
                                    task.priority === 'High'
                                      ? 'bg-red-100 text-red-700'
                                      : task.priority === 'Medium'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : 'bg-blue-100 text-blue-700'
                                  }`}
                                >
                                  {task.priority}
                                </span>
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                    task.status === 'Completed'
                                      ? 'bg-green-100 text-green-700'
                                      : task.status === 'In Progress'
                                      ? 'bg-orange-100 text-orange-700'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}
                                >
                                  {task.status}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3 mt-2">
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className={`${task.progress === 100 ? 'bg-green-500' : task.progress >= 50 ? 'bg-orange-500' : 'bg-blue-500'} h-2`}
                                  style={{ width: `${task.progress}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-gray-700">{task.progress}%</span>
                            </div>
                            <div className="text-xs text-gray-600 flex items-center space-x-3 mt-2">
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>Start: {task.startDate}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>Due: {task.dueDate}</span>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Task Detail Card (inside modal) */}
                {selectedTaskDetail && (
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Task Detail</p>
                        <h3 className="text-xl font-bold text-gray-900">{selectedTaskDetail.title}</h3>
                        <p className="text-xs text-gray-500">{selectedTaskDetail._id}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleDeleteTask(selectedTaskDetail._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete task"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                        <button onClick={() => setSelectedTaskDetail(null)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                          <X className="w-5 h-5 text-gray-600" />
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm mb-4">{selectedTaskDetail.description}</p>
                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <p className="text-xs text-gray-500 font-semibold mb-1">Priority</p>
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${
                            selectedTaskDetail.priority === 'High'
                              ? 'bg-red-100 text-red-700'
                              : selectedTaskDetail.priority === 'Medium'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {selectedTaskDetail.priority}
                        </span>
                      </div>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <p className="text-xs text-gray-500 font-semibold mb-1">Status</p>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${
                            selectedTaskDetail.status === 'Completed'
                              ? 'bg-green-100 text-green-700'
                              : selectedTaskDetail.status === 'In Progress'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {selectedTaskDetail.status}
                        </span>
                      </div>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <p className="text-xs text-gray-500 font-semibold mb-1">Start Date</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedTaskDetail.startDate}</p>
                      </div>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <p className="text-xs text-gray-500 font-semibold mb-1">Due Date</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedTaskDetail.dueDate}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-800">Progress</span>
                        <span className="text-sm font-bold text-gray-900">{selectedTaskDetail.progress}%</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`${selectedTaskDetail.progress === 100 ? 'bg-green-500' : selectedTaskDetail.progress >= 50 ? 'bg-orange-500' : 'bg-blue-500'} h-3`}
                          style={{ width: `${selectedTaskDetail.progress}%` }}
                        />
                      </div>
                      <div className="space-y-2">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={selectedTaskDetail.progress || 0}
                          onChange={(e) => handleUpdateTaskProgress(selectedTaskDetail._id, e.target.value)}
                          className="w-full accent-blue-600"
                        />
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          {[0, 25, 50, 75, 100].map((mark) => (
                            <button
                              key={mark}
                              type="button"
                              onClick={() => handleUpdateTaskProgress(selectedTaskDetail._id, mark)}
                              className={`px-2 py-1 rounded font-semibold transition ${
                                selectedTaskDetail.progress === mark
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                            >
                              {mark}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Recent Feedback Section */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 bg-linear-to-r from-green-50 to-white">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                <ThumbsUp className="w-4 h-4 text-green-600" />
                <span>Recent Feedback</span>
              </h3>
              <p className="text-sm text-gray-600 mt-1">Your latest reviews and comments</p>
            </div>
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Feedback</span>
            </button>
          </div>
          <div className="divide-y divide-gray-200">
            {recentFeedback.map((item) => (
              <div key={item.id} className="px-6 py-4 bg-white hover:bg-green-50/20 transition">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="font-semibold text-gray-900">{item.intern}</p>
                      <span className="text-gray-400">•</span>
                      <p className="text-sm text-gray-600">{item.task}</p>
                    </div>
                    <p className="text-sm text-gray-700 italic">"{item.feedback}"</p>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <div className="flex">
                      {[...Array(item.rating)].map((_, i) => (
                        <ThumbsUp key={i} className="w-4 h-4 text-green-500 fill-green-500" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500">{item.date}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Add Feedback Modal */}
        {showFeedbackModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-green-50 to-white flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Add Intern Feedback</h2>
                  <p className="text-sm text-gray-600 mt-1">Record your notes after a review or check-in</p>
                </div>
                <button onClick={() => setShowFeedbackModal(false)} className="p-2 hover:bg-gray-200 rounded-lg transition">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <form className="p-6 space-y-4" onSubmit={handleSubmitFeedback}>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Intern</label>
                  <select
                    value={newFeedback.internId}
                    onChange={(e) => setNewFeedback({ ...newFeedback, internId: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select an intern</option>
                    {interns.map((intern) => (
                      <option key={intern._id} value={intern._id}>
                        {intern.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Task</label>
                  <select
                    value={selectedTaskForFeedback || ''}
                    onChange={(e) => setSelectedTaskForFeedback(e.target.value)}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    required
                  >
                    <option value="">Select a task</option>
                    {newFeedback.internId && tasks
                      .filter(task => task.assignedTo?._id === newFeedback.internId)
                      .map((task) => (
                        <option key={task._id} value={task._id}>
                          {task.title}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Feedback</label>
                  <textarea
                    rows="3"
                    value={newFeedback.feedback}
                    onChange={(e) => setNewFeedback({ ...newFeedback, feedback: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="What went well? What to improve?"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Rating</label>
                  <select
                    value={newFeedback.rating}
                    onChange={(e) => setNewFeedback({ ...newFeedback, rating: Number(e.target.value) })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {[5,4,3,2,1].map((r) => (
                      <option key={r} value={r}>{r} / 5</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowFeedbackModal(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold"
                  >
                    Save Feedback
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Blocked Interns Alert Section */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 bg-linear-to-r from-red-50 to-white">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Blocked Interns Alert</span>
              </h3>
              <p className="text-sm text-gray-600 mt-1">Interns facing blockers that need your attention</p>
            </div>
            <div className="flex items-center space-x-2 bg-red-100 px-3 py-2 rounded-lg">
              <span className="text-red-700 font-bold text-lg">{blockedInterns.length}</span>
              <span className="text-red-600 text-sm font-medium">blocked</span>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {blockedInterns.map((item) => (
              <div key={item.id} className="px-6 py-5 flex items-center justify-between bg-white hover:bg-red-50/30 transition">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <p className="text-gray-900 font-bold text-base">{item.name}</p>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        item.severity === 'Critical'
                          ? 'bg-red-100 text-red-700 border border-red-300'
                          : 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                      }`}
                    >
                      {item.severity}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">{item.daysSince} days</span>
                  </div>
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Issue:</span> {item.issue}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-800 hover:border-blue-500 hover:text-blue-600 transition">
                    Contact
                  </button>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Resolve</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
