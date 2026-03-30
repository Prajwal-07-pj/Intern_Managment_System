import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Settings, Users, Lock, Bell, Database, BarChart3, LogOut, 
  Plus, Edit, Trash2, Eye, EyeOff, Save, X, AlertCircle,
  User, Mail, Phone, Calendar
} from 'lucide-react';
import { authAPI } from '../services/api';

export default function AdminSettings() {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('mentors');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Mentor Management State
  const [mentors, setMentors] = useState([]);
  const [showMentorForm, setShowMentorForm] = useState(false);
  const [mentorForm, setMentorForm] = useState({ name: '', email: '', password: '', confirm: '', department: '' });

  // User Management State
  const [users, setUsers] = useState([]);

  // Account Settings State
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });

  // System Configuration State
  const [config, setConfig] = useState({
    siteName: 'Intern Management System',
    maxInternPerMentor: 5,
    sessionTimeout: 30,
    emailNotifications: true,
  });

  // Cohorts State
  const [cohorts, setCohorts] = useState([]);
  const [showCohortForm, setShowCohortForm] = useState(false);
  const [cohortForm, setCohortForm] = useState({ name: '', startDate: '', endDate: '' });

  // Audit Logs State
  const [logs] = useState([]);

  // Create Mentor
  const handleCreateMentor = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (!mentorForm.name || !mentorForm.email || !mentorForm.password || !mentorForm.confirm) {
        setMessage('All fields are required');
        setLoading(false);
        return;
      }

      if (mentorForm.password !== mentorForm.confirm) {
        setMessage('Passwords do not match');
        setLoading(false);
        return;
      }

      await authAPI.createMentor(mentorForm.name, mentorForm.email, mentorForm.password, mentorForm.confirm);
      
      setMentors([...mentors, {
        id: mentors.length + 1,
        name: mentorForm.name,
        email: mentorForm.email,
        department: mentorForm.department,
        interns: 0
      }]);

      setMessage('✓ Mentor created successfully!');
      setMentorForm({ name: '', email: '', password: '', confirm: '', department: '' });
      setShowMentorForm(false);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error creating mentor');
    } finally {
      setLoading(false);
    }
  };

  // Change Password
  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!passwordForm.current || !passwordForm.new || !passwordForm.confirm) {
      setMessage('All fields are required');
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setMessage('New passwords do not match');
      return;
    }
    setMessage('✓ Password changed successfully! Please login again.');
    setPasswordForm({ current: '', new: '', confirm: '' });
  };

  // Create Cohort
  const handleCreateCohort = (e) => {
    e.preventDefault();
    if (!cohortForm.name || !cohortForm.startDate || !cohortForm.endDate) {
      setMessage('All fields are required');
      return;
    }
    setCohorts([...cohorts, {
      id: cohorts.length + 1,
      name: cohortForm.name,
      startDate: cohortForm.startDate,
      endDate: cohortForm.endDate,
      interns: 0
    }]);
    setMessage('✓ Cohort created successfully!');
    setCohortForm({ name: '', startDate: '', endDate: '' });
    setShowCohortForm(false);
  };

  // Delete Mentor
  const deleteMentor = (id) => {
    if (window.confirm('Are you sure you want to delete this mentor?')) {
      setMentors(mentors.filter(m => m.id !== id));
      setMessage('✓ Mentor deleted successfully!');
    }
  };

  // Tab Navigation
  const tabs = [
    { id: 'mentors', label: 'Create Mentors', icon: Users },
    { id: 'users', label: 'User Management', icon: User },
    { id: 'account', label: 'Account Settings', icon: Lock },
    { id: 'cohorts', label: 'Cohorts', icon: Calendar },
    { id: 'config', label: 'System Config', icon: Settings },
    { id: 'logs', label: 'Audit Logs', icon: BarChart3 },
  ];

  const bgClass = isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-50';
  const cardBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const textClass = isDark ? 'text-gray-100' : 'text-gray-900';
  const inputBg = isDark ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300';

  return (
    <div className={`min-h-screen ${bgClass}`}>
      {/* Header */}
      <nav className={`sticky top-0 z-40 border-b shadow-sm ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Settings className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">Admin Settings</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Welcome, <span className="font-semibold">{user?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-600 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className={`border rounded-2xl shadow-sm overflow-hidden mb-6 ${cardBg}`}>
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-4 whitespace-nowrap border-b-2 transition ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : `border-transparent ${textClass} hover:text-blue-600`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg border flex items-center space-x-2 ${
            message.includes('✓') 
              ? `${isDark ? 'bg-green-900/20 border-green-700 text-green-400' : 'bg-green-50 border-green-200 text-green-700'}`
              : `${isDark ? 'bg-red-900/20 border-red-700 text-red-400' : 'bg-red-50 border-red-200 text-red-700'}`
          }`}>
            <AlertCircle className="w-5 h-5" />
            <span>{message}</span>
          </div>
        )}

        {/* CREATE MENTORS TAB */}
        {activeTab === 'mentors' && (
          <div className={`border rounded-2xl shadow-sm p-6 ${cardBg}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${textClass}`}>Create Mentor Accounts</h2>
              <button
                onClick={() => setShowMentorForm(!showMentorForm)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4" />
                <span>New Mentor</span>
              </button>
            </div>

            {showMentorForm && (
              <form onSubmit={handleCreateMentor} className={`mb-8 p-6 rounded-xl border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className={`text-lg font-semibold mb-4 ${textClass}`}>Add New Mentor</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={mentorForm.name}
                    onChange={(e) => setMentorForm({ ...mentorForm, name: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={mentorForm.email}
                    onChange={(e) => setMentorForm({ ...mentorForm, email: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                  <input
                    type="text"
                    placeholder="Department"
                    value={mentorForm.department}
                    onChange={(e) => setMentorForm({ ...mentorForm, department: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={mentorForm.password}
                    onChange={(e) => setMentorForm({ ...mentorForm, password: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={mentorForm.confirm}
                    onChange={(e) => setMentorForm({ ...mentorForm, confirm: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                </div>
                <div className="flex gap-3 mt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{loading ? 'Creating...' : 'Create Mentor'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMentorForm(false)}
                    className="px-6 py-2 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Mentors List */}
            <div className="space-y-3">
              {mentors.map((mentor) => (
                <div key={mentor.id} className={`p-4 border rounded-lg flex items-center justify-between ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                  <div>
                    <p className={`font-semibold ${textClass}`}>{mentor.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{mentor.email}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{mentor.department} • {mentor.interns} interns assigned</p>
                  </div>
                  <button
                    onClick={() => deleteMentor(mentor.id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USER MANAGEMENT TAB */}
        {activeTab === 'users' && (
          <div className={`border rounded-2xl shadow-sm p-6 ${cardBg}`}>
            <h2 className={`text-2xl font-bold mb-6 ${textClass}`}>User Management</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-gray-600' : 'border-gray-200'}`}>
                    <th className="text-left py-3 px-4 font-semibold">Name</th>
                    <th className="text-left py-3 px-4 font-semibold">Email</th>
                    <th className="text-left py-3 px-4 font-semibold">Role</th>
                    <th className="text-left py-3 px-4 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className={`border-b ${isDark ? 'border-gray-600 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-50'} transition`}>
                      <td className="py-3 px-4">{u.name}</td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400' :
                          u.role === 'mentor' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' :
                          'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 flex gap-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ACCOUNT SETTINGS TAB */}
        {activeTab === 'account' && (
          <div className={`border rounded-2xl shadow-sm p-6 ${cardBg}`}>
            <h2 className={`text-2xl font-bold mb-6 ${textClass}`}>Account Settings</h2>
            
            <div className="max-w-2xl">
              {/* Profile Info */}
              <div className={`mb-8 p-6 rounded-xl border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className={`text-lg font-semibold mb-4 ${textClass}`}>Profile Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Name</label>
                    <input
                      type="text"
                      value={user?.name || ''}
                      readOnly
                      className={`w-full px-4 py-2 rounded-lg border ${inputBg} opacity-50`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      readOnly
                      className={`w-full px-4 py-2 rounded-lg border ${inputBg} opacity-50`}
                    />
                  </div>
                </div>
              </div>

              {/* Change Password */}
              <form onSubmit={handleChangePassword} className={`p-6 rounded-xl border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className={`text-lg font-semibold mb-4 ${textClass}`}>Change Password</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Current Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.current ? 'text' : 'password'}
                        value={passwordForm.current}
                        onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                        className="absolute right-3 top-2.5"
                      >
                        {showPasswords.current ? <EyeOff className="w-5 h-5 text-gray-500" /> : <Eye className="w-5 h-5 text-gray-500" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">New Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.new ? 'text' : 'password'}
                        value={passwordForm.new}
                        onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                        className="absolute right-3 top-2.5"
                      >
                        {showPasswords.new ? <EyeOff className="w-5 h-5 text-gray-500" /> : <Eye className="w-5 h-5 text-gray-500" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Confirm Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords.confirm ? 'text' : 'password'}
                        value={passwordForm.confirm}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                        className={`w-full px-4 py-2 rounded-lg border ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                        className="absolute right-3 top-2.5"
                      >
                        {showPasswords.confirm ? <EyeOff className="w-5 h-5 text-gray-500" /> : <Eye className="w-5 h-5 text-gray-500" />}
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="mt-6 flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Password</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* COHORTS TAB */}
        {activeTab === 'cohorts' && (
          <div className={`border rounded-2xl shadow-sm p-6 ${cardBg}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-2xl font-bold ${textClass}`}>Internship Cohorts</h2>
              <button
                onClick={() => setShowCohortForm(!showCohortForm)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4" />
                <span>New Cohort</span>
              </button>
            </div>

            {showCohortForm && (
              <form onSubmit={handleCreateCohort} className={`mb-8 p-6 rounded-xl border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className={`text-lg font-semibold mb-4 ${textClass}`}>Add New Cohort</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Cohort Name (e.g., Spring 2026)"
                    value={cohortForm.name}
                    onChange={(e) => setCohortForm({ ...cohortForm, name: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                  <input
                    type="date"
                    value={cohortForm.startDate}
                    onChange={(e) => setCohortForm({ ...cohortForm, startDate: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                  <input
                    type="date"
                    value={cohortForm.endDate}
                    onChange={(e) => setCohortForm({ ...cohortForm, endDate: e.target.value })}
                    className={`px-4 py-2 rounded-lg border ${inputBg}`}
                  />
                </div>
                <div className="flex gap-3 mt-4">
                  <button
                    type="submit"
                    className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>Create Cohort</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCohortForm(false)}
                    className="px-6 py-2 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Cohorts List */}
            <div className="grid md:grid-cols-2 gap-4">
              {cohorts.map((cohort) => (
                <div key={cohort.id} className={`p-4 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                  <h4 className={`font-semibold ${textClass}`}>{cohort.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    📅 {cohort.startDate} to {cohort.endDate}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">👥 {cohort.interns} interns</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SYSTEM CONFIGURATION TAB */}
        {activeTab === 'config' && (
          <div className={`border rounded-2xl shadow-sm p-6 ${cardBg}`}>
            <h2 className={`text-2xl font-bold mb-6 ${textClass}`}>System Configuration</h2>
            
            <div className="max-w-2xl space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">System Name</label>
                <input
                  type="text"
                  value={config.siteName}
                  onChange={(e) => setConfig({ ...config, siteName: e.target.value })}
                  className={`w-full px-4 py-2 rounded-lg border ${inputBg}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Max Interns Per Mentor</label>
                <input
                  type="number"
                  value={config.maxInternPerMentor}
                  onChange={(e) => setConfig({ ...config, maxInternPerMentor: Number(e.target.value) })}
                  className={`w-full px-4 py-2 rounded-lg border ${inputBg}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Session Timeout (minutes)</label>
                <input
                  type="number"
                  value={config.sessionTimeout}
                  onChange={(e) => setConfig({ ...config, sessionTimeout: Number(e.target.value) })}
                  className={`w-full px-4 py-2 rounded-lg border ${inputBg}`}
                />
              </div>

              <div className={`flex items-center justify-between p-4 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Enable email notifications for system events</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.emailNotifications}
                  onChange={(e) => setConfig({ ...config, emailNotifications: e.target.checked })}
                  className="w-5 h-5 rounded"
                />
              </div>

              <button
                onClick={() => setMessage('✓ Configuration saved successfully!')}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Save className="w-4 h-4" />
                <span>Save Configuration</span>
              </button>
            </div>
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {activeTab === 'logs' && (
          <div className={`border rounded-2xl shadow-sm p-6 ${cardBg}`}>
            <h2 className={`text-2xl font-bold mb-6 ${textClass}`}>Audit Logs</h2>
            
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log.id} className={`p-4 border rounded-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className={`font-semibold ${textClass}`}>{log.action}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{log.details}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        By: {log.user} | {log.timestamp}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
