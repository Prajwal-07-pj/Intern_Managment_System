import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { tasksAPI } from '../services/api';
import { 
  CheckSquare, Search, Filter, X, Clock, CheckCircle2, 
  AlertTriangle, User, Award, TrendingUp, ArrowLeft,
  Calendar, FileText, Briefcase
} from 'lucide-react';

export default function Tasks() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    assignedTo: '',
    status: 'Not Started',
    startDate: '',
    dueDate: '',
  });

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await tasksAPI.getAll();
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

  const handleCreateTask = (e) => {
    e.preventDefault();
    const title = newTask.title.trim();
    if (!title || !newTask.intern.trim() || !newTask.mentor.trim()) return;

    const nextId = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
    const progressVal = Math.min(100, Math.max(0, Number(newTask.progress) || 0));
    const statusVal = newTask.status || (progressVal === 100 ? 'Completed' : progressVal > 0 ? 'In Progress' : 'Not Started');

    const taskEntry = {
      id: nextId,
      title,
      intern: newTask.intern.trim(),
      mentor: newTask.mentor.trim(),
      priority: newTask.priority,
      status: statusVal,
      progress: statusVal === 'Completed' ? 100 : progressVal,
      dueDate: newTask.dueDate || new Date().toISOString().slice(0, 10),
      startDate: newTask.startDate || new Date().toISOString().slice(0, 10),
      department: newTask.department || 'General',
      description: newTask.description || 'No description provided.',
    };

    setTasks((prev) => [taskEntry, ...prev]);
    setShowAddModal(false);
    setNewTask({
      title: '',
      intern: '',
      mentor: '',
      priority: 'Medium',
      status: 'Not Started',
      progress: 0,
      dueDate: '',
      startDate: '',
      department: '',
      description: '',
    });
  };

  // Filter tasks based on search and filters
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.intern.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.mentor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Stats
  const stats = [
    { label: 'Total Tasks', value: tasks.length, icon: CheckSquare, color: 'blue' },
    { label: 'Completed', value: tasks.filter(t => t.status === 'Completed').length, icon: CheckCircle2, color: 'green' },
    { label: 'In Progress', value: tasks.filter(t => t.status === 'In Progress').length, icon: Clock, color: 'orange' },
    { label: 'Not Started', value: tasks.filter(t => t.status === 'Not Started').length, icon: AlertTriangle, color: 'red' },
  ];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'}`}>
      {/* Top nav */}
      <nav className={`sticky top-0 z-40 border-b shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Admin Console</p>
              <span className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Intern Management System</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/admin')}
              className={`px-4 py-2 rounded-lg font-medium transition flex items-center space-x-2 ${isDark ? 'bg-slate-700 hover:bg-slate-600 text-gray-200' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'}`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>
            <div className="text-right mr-3 hidden sm:block">
              <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.name || 'Admin'}</p>
              <p className="text-xs text-gray-500">{user?.email || 'admin@example.com'}</p>
            </div>
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>All Tasks</h1>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>View and manage all tasks across interns and mentors</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            const colors = {
              blue: 'from-blue-500 to-blue-600',
              green: 'from-green-500 to-green-600',
              orange: 'from-orange-500 to-orange-600',
              red: 'from-red-500 to-red-600'
            };
            return (
              <div
                key={`stat-${idx}-${stat.label}`}
                className={`border rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${colors[stat.color]} rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{stat.label}</p>
                <p className={`text-3xl font-bold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Filters and Search */}
        <div className={`border rounded-2xl p-6 shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by task, intern, or mentor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-700 border-white/10 text-white placeholder-gray-500' : 'border-gray-300 text-gray-900 placeholder-gray-400'}`}
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-700 border-white/10 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
            >
              <option value="all">All Status</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className={`px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-700 border-white/10 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
            >
              <option value="all">All Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {/* Clear Filters */}
            {(searchQuery || statusFilter !== 'all' || priorityFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setPriorityFilter('all');
                }}
                className={`px-4 py-3 rounded-lg font-medium transition flex items-center space-x-2 ${isDark ? 'bg-slate-700 hover:bg-slate-600 text-gray-200' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
              >
                <X className="w-4 h-4" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Tasks Table */}
        <div className={`border rounded-2xl shadow-sm overflow-hidden ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
          <div className={`px-6 py-5 border-b ${isDark ? 'border-white/10 bg-slate-700/50' : 'border-gray-200 bg-gradient-to-r from-blue-50 to-white'}`}>
            <h2 className={`text-xl font-bold flex items-center space-x-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Tasks List</span>
            </h2>
            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={`border-b ${isDark ? 'bg-slate-700 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                <tr>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Task</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Intern</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Mentor</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Priority</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Progress</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Due Date</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/10' : 'divide-gray-200'}`}>
                {filteredTasks.map((task, taskIdx) => (
                  <tr
                    key={task._id || task.id || `task-${taskIdx}`}
                    onClick={() => setSelectedTask(task)}
                    className={`cursor-pointer transition-colors ${isDark ? 'hover:bg-slate-700' : 'hover:bg-blue-50'}`}
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{task.title}</p>
                        <p className="text-xs text-gray-500">{task.department}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-900'}`}>{task.intern}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Award className="w-4 h-4 text-gray-400" />
                        <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-900'}`}>{task.mentor}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        task.priority === 'High' ? 'bg-red-100 text-red-700' :
                        task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${
                        task.status === 'Completed' ? 'bg-green-100 text-green-700' :
                        task.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {task.status === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
                        {task.status === 'In Progress' && <Clock className="w-3 h-3" />}
                        {task.status === 'Not Started' && <AlertTriangle className="w-3 h-3" />}
                        <span>{task.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              task.progress === 100 ? 'bg-green-500' :
                              task.progress >= 50 ? 'bg-orange-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-gray-700 w-12">{task.progress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredTasks.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-500">No tasks found matching your filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-white px-6 py-5 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedTask.title}</h2>
                <p className="text-gray-600 text-xs mt-1">Task ID: #{selectedTask.id}</p>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="p-2 hover:bg-gray-200 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{selectedTask.description}</p>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1">Intern</p>
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-blue-600" />
                    <p className="text-gray-900 font-medium">{selectedTask.intern}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1">Mentor</p>
                  <div className="flex items-center space-x-2">
                    <Award className="w-4 h-4 text-blue-600" />
                    <p className="text-gray-900 font-medium">{selectedTask.mentor}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1">Priority</p>
                  <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold ${
                    selectedTask.priority === 'High' ? 'bg-red-100 text-red-700' :
                    selectedTask.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {selectedTask.priority}
                  </span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1">Status</p>
                  <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-lg text-sm font-bold ${
                    selectedTask.status === 'Completed' ? 'bg-green-100 text-green-700' :
                    selectedTask.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedTask.status === 'Completed' && <CheckCircle2 className="w-4 h-4" />}
                    {selectedTask.status === 'In Progress' && <Clock className="w-4 h-4" />}
                    {selectedTask.status === 'Not Started' && <AlertTriangle className="w-4 h-4" />}
                    <span>{selectedTask.status}</span>
                  </span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1">Department</p>
                  <p className="text-gray-900 font-medium">{selectedTask.department}</p>
                </div>
              </div>

              {/* Progress */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Progress</h3>
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-700">Completion: {selectedTask.progress}%</p>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-3 transition-all ${
                        selectedTask.progress === 100 ? 'bg-green-500' :
                        selectedTask.progress >= 50 ? 'bg-orange-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${selectedTask.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1">Start Date</p>
                  <p className="text-gray-900 font-medium">
                    {new Date(selectedTask.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-1">Due Date</p>
                  <p className="text-gray-900 font-medium">
                    {new Date(selectedTask.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-white px-6 py-5 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Create Task</h2>
                <p className="text-sm text-gray-600 mt-1">Add a new task for any intern and mentor</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-200 rounded-lg transition">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <form className="p-6 space-y-4" onSubmit={handleCreateTask}>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Implement onboarding flow"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Intern</label>
                  <input
                    type="text"
                    value={newTask.intern}
                    onChange={(e) => setNewTask({ ...newTask, intern: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Intern name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Mentor</label>
                  <input
                    type="text"
                    value={newTask.mentor}
                    onChange={(e) => setNewTask({ ...newTask, mentor: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Mentor name"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Status</label>
                  <select
                    value={newTask.status}
                    onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option>Not Started</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Start Date</label>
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
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Due Date</label>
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
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newTask.progress}
                    onChange={(e) => setNewTask({ ...newTask, progress: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Department</label>
                  <input
                    type="text"
                    value={newTask.department}
                    onChange={(e) => setNewTask({ ...newTask, department: e.target.value })}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Engineering"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Key details, requirements, and expected outcome"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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
          </div>
        </div>
      )}
    </div>
  );
}
