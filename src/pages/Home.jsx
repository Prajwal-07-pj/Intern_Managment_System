import React, { useState, useEffect } from 'react';
import { Briefcase, Users, Target, Zap, ArrowRight, CheckCircle, Code, TrendingUp, Award, Clock, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function InternManagementHome() {
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    setIsVisible(true);
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: <Users className="w-8 h-8" />,
      title: "Streamlined Onboarding",
      description: "Efficiently manage intern recruitment and onboarding with automated workflows and digital documentation"
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Goal Management",
      description: "Set clear objectives, track milestones, and measure intern progress throughout their tenure"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Performance Analytics",
      description: "Access comprehensive dashboards and reports to evaluate intern performance and program ROI"
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "Project Tracking",
      description: "Assign tasks, monitor deliverables, and ensure seamless collaboration across teams"
    }
  ];

  const benefits = [
    "Reduce administrative overhead by 60%",
    "Improve intern retention rates",
    "Data-driven decision making",
    "Seamless integration with HR systems"
  ];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
      {/* Navigation */}
      <nav className={`sticky top-0 z-50 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b shadow-sm`}>
        <div className="container mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <span className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Intern Management System
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition ${isDark ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button onClick={() => window.location.href = '/login'} className={`px-6 py-2 border rounded-lg transition-all font-medium ${isDark ? 'text-blue-400 border-blue-400 hover:bg-gray-700' : 'text-blue-600 border-blue-600 hover:bg-blue-50'}`}>
              Sign In
            </button>
            <button onClick={() => window.location.href = '/create-account'} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium shadow-sm">
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-8 pt-20 pb-24">
        <div className={`max-w-6xl mx-auto transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full border mb-6 ${isDark ? 'bg-blue-900/30 border-blue-700 text-blue-300' : 'bg-blue-50 border-blue-200'}`}>
                <Award className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                <span className={`text-sm font-medium ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>Enterprise-Grade Solution</span>
              </div>
              
              <h1 className={`text-5xl md:text-6xl font-bold mb-6 leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Elevate Your Internship Program
              </h1>
              
              <p className={`text-xl mb-8 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                A comprehensive platform designed to streamline intern management, enhance productivity, and deliver measurable results for your organization.
              </p>

              <div className="flex items-center space-x-4 mb-10">
                <button onClick={() => window.location.href = '/create-account'} className="group px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl flex items-center space-x-2">
                  <span>Get Started Free</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className={`px-8 py-4 border-2 rounded-lg font-semibold transition-all ${isDark ? 'bg-gray-800 border-gray-600 text-white hover:border-blue-500 hover:text-blue-400' : 'bg-white border-gray-300 text-gray-700 hover:border-blue-600 hover:text-blue-600'}`}>
                  View Documentation
                </button>
              </div>

              <div className="space-y-3">
                {benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className={`rounded-2xl p-8 shadow-xl ${isDark ? 'bg-gradient-to-br from-gray-800 to-gray-700' : 'bg-gradient-to-br from-blue-50 to-blue-100'}`}>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`p-6 rounded-xl shadow-md border transition-shadow hover:shadow-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-100'}`}>
                    <Users className={`w-10 h-10 mb-3 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                    <div className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>2,500+</div>
                    <div className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Active Interns</div>
                  </div>
                  <div className={`p-6 rounded-xl shadow-md border transition-shadow hover:shadow-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-100'}`}>
                    <Briefcase className={`w-10 h-10 mb-3 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                    <div className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>850+</div>
                    <div className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Organizations</div>
                  </div>
                  <div className={`p-6 rounded-xl shadow-md border transition-shadow hover:shadow-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-100'}`}>
                    <TrendingUp className={`w-10 h-10 mb-3 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                    <div className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>95%</div>
                    <div className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Success Rate</div>
                  </div>
                  <div className={`p-6 rounded-xl shadow-md border transition-shadow hover:shadow-lg ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-100'}`}>
                    <Clock className={`w-10 h-10 mb-3 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                    <div className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>60%</div>
                    <div className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Time Saved</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className={`py-20 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <div className="container mx-auto px-8">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Comprehensive Features</h2>
            <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>All the tools you need to manage a successful internship program from start to finish</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className={`group p-8 border rounded-xl hover:shadow-xl transition-all duration-300 ${isDark ? 'bg-gray-700 border-gray-600 hover:border-blue-400' : 'bg-white border-gray-200 hover:border-blue-300'}`}
              >
                <div className={`w-16 h-16 rounded-lg flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}`}>
                  <div className={`group-hover:text-white transition-colors ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    {feature.icon}
                  </div>
                </div>
                <h3 className={`text-xl font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>{feature.title}</h3>
                <p className={`leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-8 py-20">
        <div className={`rounded-2xl p-12 text-center shadow-2xl max-w-5xl mx-auto ${isDark ? 'bg-gradient-to-br from-blue-700 to-blue-800' : 'bg-blue-600'}`}>
          <h2 className={`text-4xl font-bold mb-4 text-white`}>Ready to Transform Your Internship Program?</h2>
          <p className={`text-lg mb-8 max-w-2xl mx-auto ${isDark ? 'text-blue-100' : 'text-blue-100'}`}>
            Join leading organizations worldwide that trust our free, open-source platform to manage their internship programs effectively
          </p>
          <div className="flex items-center justify-center space-x-4">
            <button onClick={() => window.location.href = '/create-account'} className="px-10 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-50 transition-all shadow-lg">
              Get Started Free
            </button>
            <button className={`px-10 py-4 rounded-lg font-semibold transition-all border-2 ${isDark ? 'bg-blue-900 text-white border-blue-500 hover:bg-blue-800' : 'bg-blue-700 text-white border-blue-400 hover:bg-blue-800'}`}>
              Learn More
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className={`py-12 ${isDark ? 'bg-gray-900 text-gray-400' : 'bg-gray-900 text-gray-400'}`}>
        <div className="container mx-auto px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-bold">IMS</span>
              </div>
              <p className="text-sm">Professional internship management solution for modern organizations.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">API</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>© 2025 Intern Management System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}