import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersAPI, tasksAPI } from '../services/api';
import { 
  TrendingUp, Users, Award, ArrowLeft, X, Mail, 
  CheckCircle2, Clock, AlertCircle, Briefcase, PieChart,
  BarChart3, Target, Trophy, ChevronRight
} from 'lucide-react';

export default function Progress() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [mentors, setMentors] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [mentorsRes, tasksRes] = await Promise.all([
        usersAPI.getMentors(),
        tasksAPI.getAll(),
      ]);
      
      setMentors(mentorsRes.data || []);
      setTasks(tasksRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate mentor statistics
  const getMentorStats = (mentor) => {
    const interns = mentor.assignedInterns || [];
    const internIds = interns.map(i => i._id);
    const mentorTasks = tasks.filter(t => internIds.includes(t.assignedTo?._id));
    const completedTasks = mentorTasks.filter(t => t.status === 'Completed').length;
    const totalTasks = mentorTasks.length;
    const avgProgress = totalTasks > 0 
      ? Math.round(mentorTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / totalTasks)
      : 0;

    return {
      totalInterns: interns.length,
      totalTasks,
      completedTasks,
      avgProgress,
      interns
    };
  };

  // Calculate individual intern progress for pie chart
  const getInternProgress = (mentor) => {
    const interns = mentor.assignedInterns || [];
    
    return interns.map(intern => {
      const internTasks = tasks.filter(t => t.assignedTo?._id === intern._id);
      const completedTasks = internTasks.filter(t => t.status === 'Completed').length;
      const totalTasks = internTasks.length;
      const progressPercent = totalTasks > 0 
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

      return {
        internId: intern._id,
        internName: intern.name,
        internEmail: intern.email,
        totalTasks,
        completedTasks,
        progressPercent,
        status: progressPercent >= 75 ? 'Excellent' : 
                progressPercent >= 50 ? 'Good' : 
                progressPercent >= 25 ? 'Fair' : 'Needs Attention'
      };
    });
  };

  const handleMentorClick = (mentor) => {
    setSelectedMentor(mentor);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading progress data...</p>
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
              onClick={() => navigate('/admin')}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Progress Analytics</h1>
                <p className="text-xs text-gray-600">Mentor & Intern Performance Overview</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{user?.name || 'Admin'}</p>
              <p className="text-xs text-gray-500">{user?.role || 'Administrator'}</p>
            </div>
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {!selectedMentor ? (
          <>
            {/* Overview Stats */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 font-medium">Total Mentors</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{mentors.length}</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 font-medium">Active Interns</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {mentors.reduce((sum, m) => sum + (m.assignedInterns?.length || 0), 0)}
                </p>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 font-medium">Total Tasks</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{tasks.length}</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-sm text-gray-600 font-medium">Completed</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {tasks.filter(t => t.status === 'Completed').length}
                </p>
              </div>
            </div>

            {/* Mentor Cards Grid */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Mentor Performance</h2>
              <p className="text-gray-600 mb-6">Click on a mentor to view detailed intern progress</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mentors.map((mentor) => {
                const stats = getMentorStats(mentor);
                return (
                  <div
                    key={mentor._id}
                    onClick={() => handleMentorClick(mentor)}
                    className="bg-white border-2 border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-blue-500 transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                  >
                    {/* Mentor Header */}
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                        {mentor.name[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900">{mentor.name}</h3>
                        <p className="text-sm text-gray-600 flex items-center space-x-1">
                          <Mail className="w-3 h-3" />
                          <span>{mentor.email}</span>
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-blue-50 rounded-lg p-3 text-center">
                        <Users className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-blue-600">{stats.totalInterns}</p>
                        <p className="text-xs text-gray-600">Interns</p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-3 text-center">
                        <Briefcase className="w-4 h-4 text-green-600 mx-auto mb-1" />
                        <p className="text-2xl font-bold text-green-600">{stats.totalTasks}</p>
                        <p className="text-xs text-gray-600">Tasks</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 font-medium">Overall Progress</span>
                        <span className="text-gray-900 font-bold">{stats.avgProgress}%</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            stats.avgProgress >= 75 ? 'bg-green-500' :
                            stats.avgProgress >= 50 ? 'bg-blue-500' :
                            stats.avgProgress >= 25 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${stats.avgProgress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500">
                        {stats.completedTasks} of {stats.totalTasks} tasks completed
                      </p>
                    </div>
                  </div>
                );
              })}

              {mentors.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No mentors found</p>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Detailed Mentor View with Pie Charts */
          <MentorDetailView
            mentor={selectedMentor}
            internProgress={getInternProgress(selectedMentor)}
            onClose={() => setSelectedMentor(null)}
          />
        )}
      </main>
    </div>
  );
}

// Mentor Detail View Component with Pie Chart
function MentorDetailView({ mentor, internProgress, onClose }) {
  // Calculate pie chart segments
  const totalProgress = internProgress.reduce((sum, i) => sum + i.progressPercent, 0);
  const avgProgress = internProgress.length > 0 ? Math.round(totalProgress / internProgress.length) : 0;

  // Prepare data for pie chart (using CSS conic-gradient)
  const getPieChartSegments = () => {
    if (internProgress.length === 0) return [];
    
    const colors = [
      '#3B82F6', // blue
      '#10B981', // green
      '#F59E0B', // amber
      '#EF4444', // red
      '#8B5CF6', // purple
      '#EC4899', // pink
      '#14B8A6', // teal
      '#F97316', // orange
    ];

    let currentAngle = 0;
    return internProgress.map((intern, index) => {
      const percentage = intern.progressPercent;
      const angle = (percentage / 100) * 360;
      const segment = {
        ...intern,
        color: colors[index % colors.length],
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
        percentage
      };
      currentAngle += angle;
      return segment;
    });
  };

  const segments = getPieChartSegments();

  // Create conic gradient string
  const createConicGradient = () => {
    if (segments.length === 0) return 'conic-gradient(#e5e7eb 0deg 360deg)';
    
    const gradientStops = segments.map((seg, idx) => {
      const nextAngle = segments[idx + 1]?.startAngle || 360;
      return `${seg.color} ${seg.startAngle}deg ${seg.endAngle}deg`;
    }).join(', ');

    return `conic-gradient(${gradientStops})`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Mentors</span>
        </button>
      </div>

      {/* Mentor Info Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
        <div className="flex items-center space-x-6 mb-6">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-xl">
            {mentor.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">{mentor.name}</h2>
            <p className="text-gray-600 flex items-center space-x-2">
              <Mail className="w-4 h-4" />
              <span>{mentor.email}</span>
            </p>
            <div className="flex items-center space-x-4 mt-3">
              <div className="flex items-center space-x-2 text-sm">
                <Users className="w-4 h-4 text-blue-600" />
                <span className="font-semibold">{internProgress.length} Interns</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Award className="w-4 h-4 text-green-600" />
                <span className="font-semibold">{avgProgress}% Avg Progress</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pie Chart and Progress Details */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <PieChart className="w-6 h-6 text-blue-600" />
            <span>Progress Distribution</span>
          </h3>

          {internProgress.length > 0 ? (
            <div className="flex flex-col items-center space-y-6">
              {/* Pie Chart Circle */}
              <div className="relative">
                <div
                  className="w-64 h-64 rounded-full shadow-2xl"
                  style={{ background: createConicGradient() }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-40 h-40 bg-white rounded-full shadow-lg flex flex-col items-center justify-center">
                    <p className="text-4xl font-bold text-gray-900">{avgProgress}%</p>
                    <p className="text-sm text-gray-600">Average</p>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="w-full space-y-2">
                {segments.map((seg) => (
                  <div key={seg.internId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="text-sm font-medium text-gray-900">{seg.internName}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-700">{seg.progressPercent}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <PieChart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No interns assigned to this mentor</p>
            </div>
          )}
        </div>

        {/* Intern Details */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-green-600" />
            <span>Intern Performance</span>
          </h3>

          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {internProgress.map((intern) => (
              <div
                key={intern.internId}
                className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                      {intern.internName[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{intern.internName}</p>
                      <p className="text-xs text-gray-500">{intern.internEmail}</p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      intern.status === 'Excellent' ? 'bg-green-100 text-green-700' :
                      intern.status === 'Good' ? 'bg-blue-100 text-blue-700' :
                      intern.status === 'Fair' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}
                  >
                    {intern.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-bold text-gray-900">{intern.progressPercent}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        intern.progressPercent >= 75 ? 'bg-green-500' :
                        intern.progressPercent >= 50 ? 'bg-blue-500' :
                        intern.progressPercent >= 25 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${intern.progressPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{intern.completedTasks} completed</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{intern.totalTasks - intern.completedTasks} pending</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {internProgress.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No interns assigned</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
