import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI } from '../services/api';
import {
  Users, Search, X, Mail, Briefcase, Calendar, Award, ArrowLeft, AlertTriangle,
  CheckCircle2, Clock
} from 'lucide-react';

export default function Interns() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'Medium',
    dueDate: '',
    description: '',
  });

  // Fetch interns on mount
  useEffect(() => {
    fetchInterns();
  }, []);

  const fetchInterns = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getInterns();
      setInterns(response.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching interns:', err);
      setError('Failed to load interns');
      setInterns([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredInterns = interns.filter(intern =>
    intern.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    intern.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || !selectedIntern) return;
    
    // Task would be added to the system here
    alert(`Task "${newTask.title}" added to ${selectedIntern.name}`);
    
    setNewTask({
      title: '',
      priority: 'Medium',
      dueDate: '',
      description: '',
    });
    setShowTaskModal(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'On Track':
        return 'bg-green-100 text-green-700';
      case 'At Risk':
        return 'bg-yellow-100 text-yellow-700';
      case 'Blocked':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'On Track':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'At Risk':
        return <AlertTriangle className="w-4 h-4" />;
      case 'Blocked':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'}`}>
      {/* Top nav */}
      <nav className={`sticky top-0 z-40 border-b shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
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
            <h1 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>All Interns</h1>
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Manage and assign tasks to all interns in the program</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className={`border rounded-2xl p-6 shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, department, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-700 border-white/10 text-white placeholder-gray-500' : 'border-gray-300 text-gray-900 placeholder-gray-400'}`}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-6">
          <div className={`border rounded-2xl p-6 shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Total Interns</p>
            <p className={`text-3xl font-bold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{interns.length}</p>
          </div>
          <div className={`border rounded-2xl p-6 shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>On Track</p>
            <p className={`text-3xl font-bold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{interns.filter(i => i.status === 'On Track').length}</p>
          </div>
          <div className={`border rounded-2xl p-6 shadow-sm ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>At Risk</p>
            <p className={`text-3xl font-bold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{interns.filter(i => i.status === 'At Risk').length}</p>
          </div>
        </div>

        {/* Interns Table */}
        <div className={`border rounded-2xl shadow-sm overflow-hidden ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={`border-b ${isDark ? 'bg-slate-700 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                <tr>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Intern</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Email</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Department</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Cohort</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Mentor</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Status</th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/10' : 'divide-gray-200'}`}>
                {filteredInterns.map((intern) => (
                  <tr
                    key={intern.id}
                    className={`transition-colors ${isDark ? 'hover:bg-slate-700' : 'hover:bg-blue-50'}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm font-bold">
                            {intern.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{intern.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{intern.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {intern.department}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700">{intern.cohort}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {intern.currentMentor ? (
                          <>
                            <Award className="w-4 h-4 text-blue-600" />
                            <span className="text-sm text-gray-900 font-medium">{intern.currentMentor}</span>
                          </>
                        ) : (
                          <span className="text-sm text-red-600 font-semibold">Not Assigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(intern.status)}`}>
                        {getStatusIcon(intern.status)}
                        <span>{intern.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => {
                          setSelectedIntern(intern);
                          setShowTaskModal(true);
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition"
                      >
                        Add Task
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredInterns.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-500">No interns found matching your search</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Task Modal */}
      {showTaskModal && selectedIntern && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-white px-6 py-5 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Add Task to {selectedIntern.name}</h2>
                <p className="text-sm text-gray-600 mt-1">{selectedIntern.email} • {selectedIntern.department}</p>
              </div>
              <button 
                onClick={() => {
                  setShowTaskModal(false);
                  setSelectedIntern(null);
                }}
                className="p-2 hover:bg-gray-200 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <form className="p-6 space-y-4" onSubmit={handleAddTask}>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">Task Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Complete API Documentation"
                  required
                />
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
                  <label className="block text-sm font-semibold text-gray-900 mb-1">Due Date</label>
                  <div className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg bg-white">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                      className="w-full outline-none text-sm"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1">Description</label>
                <textarea
                  rows="4"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Key details, requirements, and expected outcome"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowTaskModal(false);
                    setSelectedIntern(null);
                  }}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
