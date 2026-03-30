import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI, tasksAPI } from '../services/api';
import * as XLSX from 'xlsx';
import { 
  Briefcase, Users, UserCheck, ClipboardList, Settings, ArrowRight, 
  ShieldCheck, Bell, Plus, CheckCircle, AlertTriangle, TrendingUp, 
  Award, FileText, UserPlus, UserCog, Calendar, BarChart3, X, Search, LogOut,
  Moon, Sun
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [interns, setInterns] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalInterns: 0,
    totalMentors: 0,
    activeTasks: 0,
    completionRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAssignMentor, setShowAssignMentor] = useState(false);
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [searchIntern, setSearchIntern] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '' });
  const [searchInternForTask, setSearchInternForTask] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    fetchDashboardData();
    fetchNotifications();
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [tasks, interns]);

  const fetchNotifications = async () => {
    try {
      // TODO: Replace with real API call when backend is ready
      // const response = await notificationsAPI.getAllNotifications();
      // setNotifications(response.data || []);
      
      // Generate all system-wide notifications
      const generatedNotifications = [];
      
      // Check for new tasks created
      if (tasks.length > 0) {
        tasks.forEach((task) => {
          if (task.createdAt) {
            const createdTime = new Date(task.createdAt);
            const now = new Date();
            const hoursDiff = (now - createdTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 24) {
              generatedNotifications.push({
                id: `task-created-${task._id}`,
                type: 'task_created',
                message: `New task created: ${task.title} assigned to ${task.assignedTo || 'intern'}`,
                timestamp: createdTime,
                read: false,
                icon: '📋'
              });
            }
          }
        });
      }
      
      // Check for tasks completed
      if (tasks.length > 0) {
        tasks.forEach((task) => {
          if (task.status === 'Completed' && task.completedAt) {
            const completedTime = new Date(task.completedAt);
            const now = new Date();
            const hoursDiff = (now - completedTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 48) {
              generatedNotifications.push({
                id: `task-completed-${task._id}`,
                type: 'task_completed',
                message: `Task completed: ${task.title} by ${task.assignedTo || 'an intern'}`,
                timestamp: completedTime,
                read: false,
                icon: '✅'
              });
            }
          }
        });
      }
      
      // Check for interns (new registrations)
      if (interns.length > 0) {
        interns.forEach((intern) => {
          if (intern.createdAt) {
            const createdTime = new Date(intern.createdAt);
            const now = new Date();
            const hoursDiff = (now - createdTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 72) {
              generatedNotifications.push({
                id: `intern-registered-${intern._id}`,
                type: 'intern_registered',
                message: `New intern registered: ${intern.name}`,
                timestamp: createdTime,
                read: false,
                icon: '🎓'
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

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [internsRes, mentorsRes, statsRes, tasksRes] = await Promise.all([
        usersAPI.getInterns(),
        usersAPI.getMentors(),
        usersAPI.getStats(),
        tasksAPI.getAll(),
      ]);

      setInterns(internsRes.data || []);
      setMentors(mentorsRes.data || []);
      
      const tasksData = tasksRes.data || [];
      setTasks(tasksData);
      const completedTasks = tasksData.filter(t => t.status === 'Completed').length;
      const completionRate = tasksData.length > 0 ? Math.round((completedTasks / tasksData.length) * 100) : 0;

      setStats({
        totalInterns: statsRes.data?.totalInterns || 0,
        totalMentors: statsRes.data?.totalMentors || 0,
        activeTasks: tasksData.length,
        completionRate: completionRate,
      });
      
      setError('');
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const filteredInterns = interns.filter(intern =>
    intern.name.toLowerCase().includes(searchIntern.toLowerCase()) ||
    intern.email.toLowerCase().includes(searchIntern.toLowerCase())
  );

  const filteredInternsForTask = interns.filter(intern =>
    intern.name.toLowerCase().includes(searchInternForTask.toLowerCase()) ||
    intern.email.toLowerCase().includes(searchInternForTask.toLowerCase())
  );

  const handleAssignMentor = async (internId, mentorId) => {
    try {
      await usersAPI.assignMentor(internId, mentorId);
      setSelectedIntern(null);
      // Refresh the data to show updated assignments
      await fetchDashboardData();
      alert('Mentor assigned successfully!');
    } catch (err) {
      console.error('Error assigning mentor:', err);
      alert('Failed to assign mentor. Please try again.');
    }
  };

  const handleAddTask = async () => {
    if (!newTask.title || !newTask.assignedTo) {
      alert('Please fill in task title and select an intern');
      return;
    }

    try {
      await tasksAPI.create({
        title: newTask.title,
        description: newTask.description,
        assignedTo: newTask.assignedTo,
        status: 'Pending',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      });
      
      // Reset form and close modal
      setNewTask({ title: '', description: '', assignedTo: '' });
      setShowAddTask(false);
      setSearchInternForTask('');
      
      // Refresh data to show new task
      await fetchDashboardData();
      alert('Task created and assigned successfully!');
    } catch (err) {
      console.error('Error creating task:', err);
      alert('Failed to create task. Please try again.');
    }
  };

  // Summary Stats Data
  const summaryStats = [
    { 
      label: 'Total Interns', 
      value: String(stats.totalInterns), 
      trend: 'No data',
      icon: Users,
      percentage: '0%',
      bgGradient: 'from-blue-500 to-blue-600'
    },
    { 
      label: 'Total Mentors', 
      value: String(stats.totalMentors), 
      trend: 'No data',
      icon: Award,
      percentage: '0%',
      bgGradient: 'from-blue-500 to-blue-600'
    },
    { 
      label: 'Active Tasks', 
      value: String(stats.activeTasks), 
      trend: 'No data',
      icon: ClipboardList,
      percentage: '0%',
      bgGradient: 'from-green-500 to-green-600'
    },
    { 
      label: 'Completion Rate', 
      value: `${stats.completionRate}%`, 
      trend: 'No data',
      icon: TrendingUp,
      percentage: '0%',
      bgGradient: 'from-orange-500 to-orange-600'
    }
  ];

  // Compute assignments from interns data
  const assignments = interns.map((intern) => {
    const mentorInfo = intern.assignedMentor || {};
    const internTasks = tasks.filter((task) => task.assignedTo?._id === intern._id);
    const completedTasks = internTasks.filter((t) => t.status === 'Completed').length;
    const totalTasks = internTasks.length;
    const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Determine status based on progress
    let status = 'On Track';
    if (progressPercent < 50) {
      status = 'At Risk';
    } else if (progressPercent < 30) {
      status = 'Blocked';
    }

    return {
      intern: intern.name,
      internEmail: intern.email,
      mentor: mentorInfo.name || 'Not Assigned',
      mentorEmail: mentorInfo.email || '-',
      department: '-',
      cohort: '-',
      status: status,
      completed: completedTasks,
      tasks: totalTasks,
      progressPercent: progressPercent,
    };
  });

  const handleExportToExcel = () => {
    // Prepare data for Excel
    const exportData = assignments.map(row => ({
      'Intern Name': row.intern || 'N/A',
      'Intern Email': row.internEmail || 'N/A',
      'Mentor Name': row.mentor || 'Not Assigned',
      'Mentor Email': row.mentorEmail || 'N/A',
      'Department': row.department || 'Not Set',
      'Cohort': row.cohort || 'Not Set',
      'Status': row.status || 'Unknown',
      'Completed Tasks': row.completed || 0,
      'Total Tasks': row.tasks || 0,
      'Progress (%)': row.progressPercent || 0,
      'Completion Rate': row.tasks > 0 ? `${row.completed}/${row.tasks}` : '0/0'
    }));

    // Add summary row
    const totalInterns = assignments.length;
    const totalTasks = assignments.reduce((sum, row) => sum + (row.tasks || 0), 0);
    const totalCompleted = assignments.reduce((sum, row) => sum + (row.completed || 0), 0);
    const avgProgress = totalInterns > 0 
      ? Math.round(assignments.reduce((sum, row) => sum + (row.progressPercent || 0), 0) / totalInterns) 
      : 0;

    exportData.push({});
    exportData.push({
      'Intern Name': 'SUMMARY',
      'Intern Email': `Total Interns: ${totalInterns}`,
      'Mentor Name': `Total Tasks: ${totalTasks}`,
      'Mentor Email': `Completed: ${totalCompleted}`,
      'Department': '',
      'Cohort': '',
      'Status': '',
      'Completed Tasks': '',
      'Total Tasks': '',
      'Progress (%)': `${avgProgress}%`,
      'Completion Rate': `${totalCompleted}/${totalTasks}`
    });

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Set column widths
    const columnWidths = [
      { wch: 25 }, // Intern Name
      { wch: 30 }, // Intern Email
      { wch: 25 }, // Mentor Name
      { wch: 30 }, // Mentor Email
      { wch: 15 }, // Department
      { wch: 15 }, // Cohort
      { wch: 15 }, // Status
      { wch: 18 }, // Completed Tasks
      { wch: 15 }, // Total Tasks
      { wch: 15 }, // Progress (%)
      { wch: 18 }  // Completion Rate
    ];
    worksheet['!cols'] = columnWidths;

    // Apply bold styling to header row (row 1)
    const headerCells = ['A1', 'B1', 'C1', 'D1', 'E1', 'F1', 'G1', 'H1', 'I1', 'J1', 'K1'];
    headerCells.forEach(cell => {
      if (worksheet[cell]) {
        worksheet[cell].s = {
          font: { bold: true }
        };
      }
    });

    // Apply bold styling to summary row (last 2 rows)
    const summaryRowIndex = exportData.length;
    const summaryCells = [
      `A${summaryRowIndex}`, `B${summaryRowIndex}`, `C${summaryRowIndex}`, 
      `D${summaryRowIndex}`, `E${summaryRowIndex}`, `F${summaryRowIndex}`,
      `G${summaryRowIndex}`, `H${summaryRowIndex}`, `I${summaryRowIndex}`,
      `J${summaryRowIndex}`, `K${summaryRowIndex}`
    ];
    summaryCells.forEach(cell => {
      if (worksheet[cell]) {
        worksheet[cell].s = {
          font: { bold: true }
        };
      }
    });

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Intern-Mentor Assignments');

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `Intern_Mentor_Assignments_${timestamp}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, filename);
  };

  // Quick Action Buttons Data
  const quickActions = [
    { title: 'Add Intern', icon: UserPlus, action: 'Onboard a new intern', bgColor: 'bg-blue-100', textColor: 'text-blue-700', onClick: () => navigate('/create-account') },
    { title: 'Assign Mentor', icon: UserCog, action: 'Pair intern with mentor', bgColor: 'bg-blue-100', textColor: 'text-blue-700', onClick: () => setShowAssignMentor(true) },
    { title: 'Create Task', icon: ClipboardList, action: 'Add tasks and deliverables', bgColor: 'bg-green-100', textColor: 'text-green-700', onClick: () => setShowAddTask(true) },
    { title: 'Send Announcement', icon: Bell, action: 'Notify cohorts and mentors', bgColor: 'bg-orange-100', textColor: 'text-orange-700', onClick: () => navigate('/notifications') },
    { title: 'Schedule Event', icon: Calendar, action: 'Plan meetings & workshops', bgColor: 'bg-pink-100', textColor: 'text-pink-700', onClick: () => alert('Feature coming soon!') },
    { title: 'View Reports', icon: FileText, action: 'Analytics & insights', bgColor: 'bg-indigo-100', textColor: 'text-indigo-700', onClick: () => navigate('/progress') },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Top nav */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Admin Console</p>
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
                <div className={`absolute right-0 mt-2 w-96 rounded-xl shadow-2xl border z-50 ${
                  isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'
                }`}>
                  <div className={`px-4 py-3 border-b ${
                    isDark ? 'border-white/10' : 'border-gray-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <h3 className={`font-bold text-sm ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>System Notifications</h3>
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-semibold">
                        {notifications.filter(n => !n.read).length} new
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>All system-wide updates</p>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell className={`w-12 h-12 mx-auto mb-2 ${
                          isDark ? 'text-gray-600' : 'text-gray-300'
                        }`} />
                        <p className={`text-sm ${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>No notifications</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id}
                          className={`px-4 py-3 border-b transition cursor-pointer ${
                            isDark 
                              ? 'border-white/10 hover:bg-slate-700' 
                              : 'border-gray-100 hover:bg-blue-50'
                          } ${!notif.read ? (isDark ? 'bg-slate-700/50' : 'bg-blue-50/50') : ''}`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-2xl">{notif.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium ${
                                isDark ? 'text-white' : 'text-gray-900'
                              }`}>
                                {notif.message}
                              </p>
                              <p className={`text-xs mt-1 ${
                                isDark ? 'text-gray-400' : 'text-gray-500'
                              }`}>
                                {notif.timestamp.toLocaleTimeString('en-US', { 
                                  hour: '2-digit', 
                                  minute: '2-digit',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                            {!notif.read && (
                              <span className="w-2 h-2 bg-red-600 rounded-full mt-2"></span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className={`px-4 py-3 border-t ${
                    isDark ? 'border-white/10' : 'border-gray-200'
                  }`}>
                    <button 
                      onClick={() => navigate('/notifications')}
                      className="text-xs text-blue-600 hover:text-blue-700 font-semibold w-full text-center"
                    >
                      View All System Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="text-right mr-3 hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">{user?.name || 'Admin'}</p>
              <p className="text-xs text-gray-500">{user?.email || 'admin@example.com'}</p>
            </div>
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <button
              onClick={toggleTheme}
              className="ml-3 p-2 text-gray-600 hover:text-blue-600 transition-colors"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={handleLogout}
              className="ml-2 p-2 text-gray-600 hover:text-red-500 transition-colors"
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
              <ShieldCheck className="w-4 h-4" />
              <span>Admin role • Full control</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600">Manage cohorts, mentors, interns, and tasks from a single control plane.</p>
          </div>
          <div className="flex items-center space-x-3">
            
            <button
              onClick={() => navigate('/tasks')}
              className="px-5 py-3 bg-white border border-gray-200 text-gray-800 rounded-lg font-semibold hover:border-blue-500 hover:text-blue-600 transition flex items-center space-x-2"
            >
              <ClipboardList className="w-5 h-5" />
              <span>View All Tasks</span>
            </button>
            <button
              onClick={() => navigate('/create-account')}
              className="px-5 py-3 bg-white border border-gray-200 text-gray-800 rounded-lg font-semibold hover:border-blue-500 hover:text-blue-600 transition"
            >
              Create intern account
            </button>
            <button
              onClick={() => navigate('/admin/settings')}
              className="px-5 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center space-x-2"
            >
              <Settings className="w-5 h-5" />
              <span>Admin settings</span>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {summaryStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.bgGradient} rounded-xl flex items-center justify-center shadow-lg`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    {stat.percentage}
                  </span>
                </div>
                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                <p className="text-4xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className="text-sm text-blue-600 mt-2 font-medium">{stat.trend}</p>
              </div>
            );
          })}
        </div>

        {/* Quick Action Buttons Grid (6 buttons) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <button
                key={idx}
                onClick={action.onClick}
                className={`${action.bgColor} ${action.textColor} border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 text-left group`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-10 h-10 ${action.textColor} bg-white/50 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-lg mb-1">{action.title}</p>
                    <p className="text-sm opacity-80">{action.action}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* All Tasks Overview Table */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden mb-8">
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-white">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                <ClipboardList className="w-4 h-4 text-purple-600" />
                <span>All Tasks Overview</span>
              </h2>
              <p className="text-sm text-gray-600 mt-1">View all tasks with assigned interns and mentors</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Task Title</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Assigned To (Intern)</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Created By (Mentor)</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Progress</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-purple-50/30 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{task.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                          {task.assignedTo?.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <span>{task.assignedTo?.name || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                          {task.createdBy?.name?.[0]?.toUpperCase() || 'A'}
                        </div>
                        <span>{task.createdBy?.name || 'Admin'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        task.priority === 'High' ? 'bg-red-100 text-red-700' :
                        task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        task.status === 'Completed' ? 'bg-green-100 text-green-700' :
                        task.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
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
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date'}
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-sm">No tasks found</p>
                      <p className="text-gray-400 text-xs mt-1">Create tasks to see them here</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Intern-Mentor Assignments Table */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
                <Users className="w-4 h-4 text-blue-600" />
                <span>Intern-Mentor Assignments</span>
              </h2>
              <p className="text-sm text-gray-600 mt-1">Track pairings, progress, and task completion</p>
            </div>
            <button 
              onClick={handleExportToExcel}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold shadow-sm"
            >
              Export Data
            </button>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-full divide-y divide-gray-200">
              <div className="grid grid-cols-7 px-6 py-3 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <span>Intern</span>
                <span>Mentor</span>
                <span>Department</span>
                <span>Cohort</span>
                <span>Status</span>
                <span className="col-span-2">Progress</span>
              </div>
              {assignments.map((row, idx) => (
                <div key={idx} className="grid grid-cols-7 px-6 py-4 text-sm items-center bg-white hover:bg-blue-50/50 transition border-b border-gray-100">
                  <span className="font-semibold text-gray-900">{row.intern}</span>
                  <span className="text-gray-700">{row.mentor}</span>
                  <span className="text-gray-600">{row.department}</span>
                  <span className="text-gray-600">{row.cohort}</span>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold w-fit ${
                    row.status === 'On Track'
                      ? 'bg-green-100 text-green-700'
                      : row.status === 'At Risk'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {row.status}
                  </span>
                  <div className="col-span-2 flex items-center space-x-3">
                    <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-3 transition-all duration-500 ${
                          row.status === 'On Track' ? 'bg-green-500' : 
                          row.status === 'At Risk' ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${row.progressPercent}%` }}
                      />
                    </div>
                    <span className="text-gray-700 font-semibold tabular-nums w-16">
                      {row.completed}/{row.tasks}
                    </span>
                  </div>
                </div>
              ))}
              {assignments.length === 0 && (
                <div className="px-6 py-12 text-center">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-sm">No intern-mentor assignments found</p>
                  <p className="text-gray-400 text-xs mt-1">Assign mentors to interns to see them here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Assign Mentor Modal */}
      {showAssignMentor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                    <UserCog className="w-6 h-6 text-blue-600" />
                    <span>Assign Mentor to Intern</span>
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">Select an intern to assign or reassign their mentor</p>
                </div>
                <button
                  onClick={() => {
                    setShowAssignMentor(false);
                    setSelectedIntern(null);
                    setSearchIntern('');
                  }}
                  className="p-2 hover:bg-gray-200 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="mt-4 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search interns by name, department, or email..."
                  value={searchIntern}
                  onChange={(e) => setSearchIntern(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-4">
                {filteredInterns.map((intern) => (
                  <div
                    key={intern._id}
                    className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer"
                    onClick={() => setSelectedIntern(intern)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-lg font-bold">
                              {intern.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">{intern.name}</h3>
                            <p className="text-sm text-gray-500">{intern.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 mt-3">
                          <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold">
                            {intern.role}
                          </span>
                          <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full font-semibold">
                            Joined: {new Date(intern.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Current Mentor</p>
                        {intern.assignedMentor ? (
                          <div className="flex items-center space-x-2">
                            <Award className="w-4 h-4 text-blue-600" />
                            <p className="text-sm font-semibold text-gray-900">{intern.assignedMentor.name}</p>
                          </div>
                        ) : (
                          <p className="text-sm text-red-600 font-semibold">Not Assigned</p>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIntern(intern);
                          }}
                          className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
                        >
                          Assign Mentor
                        </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate('/interns');
                              }}
                              className="mt-2 px-4 py-2 bg-white border border-gray-300 text-gray-800 rounded-lg text-sm font-semibold hover:border-blue-500 hover:text-blue-600 transition"
                            >
                              Add Task
                            </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredInterns.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No interns found matching your search</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Select Mentor Modal */}
      {selectedIntern && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Select Mentor</h2>
                  <p className="text-sm text-gray-600 mt-1">Assigning mentor for: <span className="font-semibold">{selectedIntern.name}</span></p>
                </div>
                <button
                  onClick={() => setSelectedIntern(null)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-3">
                {mentors.map((mentor) => (
                  <button
                    key={mentor._id}
                    onClick={() => handleAssignMentor(selectedIntern._id, mentor._id)}
                    className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                          <Award className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{mentor.name}</h3>
                          <p className="text-sm text-gray-600">{mentor.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Assigned</p>
                        <p className="text-2xl font-bold text-blue-600">{mentor.assignedInterns?.length || 0}</p>
                        <p className="text-xs text-gray-500">interns</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {showAddTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-green-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                    <ClipboardList className="w-6 h-6 text-green-600" />
                    <span>Create and Assign Task</span>
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">Create a new task and assign it to an intern</p>
                </div>
                <button
                  onClick={() => {
                    setShowAddTask(false);
                    setNewTask({ title: '', description: '', assignedTo: '' });
                    setSearchInternForTask('');
                  }}
                  className="p-2 hover:bg-gray-200 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Task Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Task Title *
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Enter task title..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Task Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Task Description
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Enter task description..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                />
              </div>

              {/* Assign to Intern */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Assign to Intern *
                </label>
                
                {/* Search Bar */}
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search interns by name or email..."
                    value={searchInternForTask}
                    onChange={(e) => setSearchInternForTask(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                {/* Intern Selection List */}
                <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-lg">
                  {filteredInternsForTask.map((intern) => (
                    <div
                      key={intern._id}
                      onClick={() => setNewTask({ ...newTask, assignedTo: intern._id })}
                      className={`p-4 cursor-pointer hover:bg-green-50 transition-colors border-b border-gray-200 last:border-b-0 ${
                        newTask.assignedTo === intern._id ? 'bg-green-100 border-l-4 border-l-green-600' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-semibold">
                            {intern.name[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{intern.name}</p>
                            <p className="text-sm text-gray-600">{intern.email}</p>
                          </div>
                        </div>
                        {newTask.assignedTo === intern._id && (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        )}
                      </div>
                    </div>
                  ))}
                  {filteredInternsForTask.length === 0 && (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">No interns found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowAddTask(false);
                  setNewTask({ title: '', description: '', assignedTo: '' });
                  setSearchInternForTask('');
                }}
                className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTask}
                disabled={!newTask.title || !newTask.assignedTo}
                className={`px-5 py-2.5 rounded-lg font-semibold transition flex items-center space-x-2 ${
                  newTask.title && newTask.assignedTo
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <Plus className="w-5 h-5" />
                <span>Create Task</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
