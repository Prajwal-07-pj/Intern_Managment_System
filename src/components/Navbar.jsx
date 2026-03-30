import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, Search, Bell, X, Camera, Upload } from 'lucide-react';
import { notificationsAPI, usersAPI } from '../services/api';

export default function Navbar() {
  const { user, logout, login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotif, setLoadingNotif] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const fileInputRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Fetch notifications on mount and periodically
  useEffect(() => {
    fetchNotifications();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const fetchNotifications = async () => {
    try {
      setLoadingNotif(true);
      const response = await notificationsAPI.getAll({ limit: 5 });
      const notifs = response.data || [];
      setNotifications(notifs);
      
      // Count unread notifications (those not in readBy array for current user)
      const unread = notifs.filter(n => 
        !n.readBy?.some(r => r.user === user?._id)
      ).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoadingNotif(false);
    }
  };

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      fetchNotifications();
    }
  };

  const handleNotificationClick = (id) => {
    navigate('/notifications');
    setShowNotifications(false);
  };

  const handleProfilePictureClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setUploadingPicture(true);
      const formData = new FormData();
      formData.append('profilePicture', file);

      const response = await usersAPI.uploadProfilePicture(formData);
      
      // Update user in context with new profile picture
      const updatedUser = { ...user, profilePicture: response.data.profilePicture };
      const token = localStorage.getItem('token');
      login(updatedUser, token);
      
      setShowProfileMenu(false);
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert(error.response?.data?.message || 'Failed to upload profile picture');
    } finally {
      setUploadingPicture(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Are you sure you want to delete your profile picture?')) return;

    try {
      setUploadingPicture(true);
      await usersAPI.deleteProfilePicture();
      
      // Update user in context
      const updatedUser = { ...user, profilePicture: null };
      const token = localStorage.getItem('token');
      login(updatedUser, token);
      
      setShowProfileMenu(false);
    } catch (error) {
      console.error('Error deleting profile picture:', error);
      alert(error.response?.data?.message || 'Failed to delete profile picture');
    } finally {
      setUploadingPicture(false);
    }
  };

  return (
    <nav className={`border-b px-8 py-4 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between">
        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:border-purple-500 transition-colors ${isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4 relative">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button 
              onClick={handleBellClick}
              className={`relative p-2 transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
            >
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown Menu */}
            {showNotifications && (
              <div className={`absolute right-0 mt-2 w-80 rounded-lg shadow-lg border z-50 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
                <div className={`p-4 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                  <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Notifications</h3>
                  <button 
                    onClick={() => setShowNotifications(false)}
                    className={`p-1 hover:bg-gray-200 rounded transition ${isDark ? 'hover:bg-white/10' : ''}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {loadingNotif ? (
                  <div className={`p-4 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Loading...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className={`p-4 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    No notifications
                  </div>
                ) : (
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notif) => (
                      <div
                        key={notif._id}
                        onClick={() => handleNotificationClick(notif._id)}
                        className={`p-3 border-b cursor-pointer transition hover:bg-opacity-80 ${
                          isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-50'
                        }`}
                      >
                        <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {notif.title || 'Notification'}
                        </p>
                        <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {notif.message || notif.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className={`p-3 border-t text-center ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                  <button
                    onClick={() => {
                      navigate('/notifications');
                      setShowNotifications(false);
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View All Notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className={`flex items-center space-x-3 pl-4 border-l ${isDark ? 'border-white/10' : 'border-gray-200'} hover:opacity-80 transition`}
            >
              <div className="text-right">
                <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.name || 'User'}</p>
                <p className="text-xs text-gray-400">{user?.email || 'user@example.com'}</p>
              </div>
              <div className="relative group">
                {user?.profilePicture ? (
                  <img
                    src={`${API_URL}${user.profilePicture}`}
                    alt="Profile"
                    className="w-10 h-10 rounded-full object-cover border-2 border-purple-500"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
                <div className="absolute inset-0 rounded-full bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <Camera className="w-4 h-4 text-white" />
                </div>
              </div>
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className={`absolute right-0 mt-2 w-64 rounded-lg shadow-lg border z-50 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
                <div className={`p-4 border-b ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                  <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.name}</p>
                  <p className="text-xs text-gray-400">{user?.role}</p>
                </div>
                
                <div className="p-2">
                  <button
                    onClick={handleProfilePictureClick}
                    disabled={uploadingPicture}
                    className={`w-full flex items-center space-x-2 px-4 py-2 rounded transition ${
                      isDark ? 'hover:bg-white/5 text-gray-300' : 'hover:bg-gray-100 text-gray-700'
                    } ${uploadingPicture ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Upload className="w-4 h-4" />
                    <span>{uploadingPicture ? 'Uploading...' : user?.profilePicture ? 'Change Picture' : 'Upload Picture'}</span>
                  </button>
                  
                  {user?.profilePicture && (
                    <button
                      onClick={handleDeleteProfilePicture}
                      disabled={uploadingPicture}
                      className={`w-full flex items-center space-x-2 px-4 py-2 rounded transition ${
                        isDark ? 'hover:bg-white/5 text-red-400' : 'hover:bg-gray-100 text-red-600'
                      } ${uploadingPicture ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <X className="w-4 h-4" />
                      <span>Remove Picture</span>
                    </button>
                  )}
                </div>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className={`p-2 hover:text-red-400 transition-colors ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
            title="Logout"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>
    </nav>
  );
}
