import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Rocket, ShieldCheck, Users, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { authAPI } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [code, setCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [setupData, setSetupData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('credentials');
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (step === 'credentials') {
        if (!email || !password || !role) {
          setError('Please enter email, password, and select your role');
          setLoading(false);
          return;
        }

        const response = await authAPI.login(email, password, role);

        if (response.data.twoFactorRequired) {
          setChallengeToken(response.data.challengeToken);
          setCode('');
          setRecoveryCode('');
          setStep('totp');
          return;
        }

        if (response.data.setupRequired) {
          setSetupData({
            setupToken: response.data.setupToken,
            qrCodeDataURL: response.data.qrCodeDataURL,
            base32: response.data.base32,
            recoveryCodes: response.data.recoveryCodes || [],
          });
          setCode('');
          setRecoveryCode('');
          setStep('setup');
          return;
        }

        const { token, user } = response.data;
        localStorage.setItem('token', token);
        login(user, token);
        const target = user.role === 'admin' ? '/admin' : user.role === 'mentor' ? '/mentor' : '/dashboard';
        navigate(target);
      } else if (step === 'totp') {
        if (!code && !recoveryCode) {
          setError('Enter the 6-digit authenticator code or a recovery code');
          setLoading(false);
          return;
        }

        const response = await authAPI.verifyLogin({ code, recoveryCode, challengeToken });
        const { token, user } = response.data;
        
        if (!user.emailVerified) {
          setError('Email verification failed. Please try again.');
          setLoading(false);
          return;
        }
        
        localStorage.setItem('token', token);
        login(user, token);
        const target = user.role === 'admin' ? '/admin' : user.role === 'mentor' ? '/mentor' : '/dashboard';
        navigate(target);
      } else if (step === 'setup') {
        if (!code) {
          setError('Enter the 6-digit code from Google Authenticator');
          setLoading(false);
          return;
        }

        const response = await authAPI.verifySetup(code, setupData.setupToken);
        const { token, user } = response.data;
        
        if (!user.emailVerified) {
          setError('Email verification failed. Please try again.');
          setLoading(false);
          return;
        }
        
        localStorage.setItem('token', token);
        login(user, token);
        const target = user.role === 'admin' ? '/admin' : user.role === 'mentor' ? '/mentor' : '/dashboard';
        navigate(target);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      console.error('Login error:', err);
      
      // Provide specific guidance for TOTP errors
      if (step === 'totp' && err.response?.status === 500) {
        setError('Unable to verify authenticator code. Please restart your browser and try again.');
      } else if (step === 'setup' && err.response?.status === 500) {
        setError('Unable to verify authenticator code. Check your device clock is synchronized.');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'admin', label: 'Admin' },
    { value: 'mentor', label: 'Mentor' },
    { value: 'intern', label: 'Intern' },
  ];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'}`}>
      {/* Theme Toggle Button */}
      <div className="absolute top-4 right-4">
        <button
          onClick={toggleTheme}
          className={`p-3 rounded-lg transition ${isDark ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' : 'bg-white text-gray-700 hover:bg-gray-100 shadow-sm'}`}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
      <div className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-center">
        {/* Left: brand + value props */}
        <div className="space-y-6">
          <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full border font-medium ${isDark ? 'bg-blue-900/30 border-blue-700 text-blue-300' : 'bg-blue-100 border-blue-200 text-blue-700'}`}>
            <ShieldCheck className="w-4 h-4" />
            <span>Secure, role-based access</span>
          </div>
          <h1 className={`text-4xl md:text-5xl font-bold leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Sign in to your Intern Management System
          </h1>
          <p className={`text-lg max-w-xl ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            Centralized access for admins, mentors, and interns with clear permissions and audit-ready security.
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-blue-900/50 text-blue-400' : 'bg-blue-100'}`}>
                <Users className={isDark ? 'w-5 h-5' : 'w-5 h-5 text-blue-700'} />
              </div>
              <div>
                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Unified access</p>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Single sign-in for each role with tailored dashboards.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-blue-900/50 text-blue-400' : 'bg-blue-100'}`}>
                <Lock className={isDark ? 'w-5 h-5' : 'w-5 h-5 text-blue-700'} />
              </div>
              <div>
                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Granular control</p>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Role-based permissions to protect sensitive data.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: login card */}
        <div className={`border rounded-2xl shadow-xl p-8 md:p-10 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center space-x-3 mb-8">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${isDark ? 'bg-blue-700 shadow-blue-900' : 'bg-blue-600 shadow-blue-200'}`}>
              <Rocket className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className={`text-sm font-semibold ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>Intern Management System</p>
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Welcome back</h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className={`border px-4 py-3 rounded-lg text-sm ${isDark ? 'bg-red-900/30 border-red-700 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
                {error}
              </div>
            )}

            {step === 'credentials' && (
              <>
                <div className="space-y-2">
                  <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Email address</label>
                  <div className="relative">
                    <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'} border`}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Password</label>
                  <div className="relative">
                    <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'} border`}
                      placeholder="Enter your password"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Select role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                  >
                    <option value="" disabled>
                      Choose your role
                    </option>
                    {roles.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Permissions and dashboards adjust automatically based on role.
                  </p>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className={`flex items-center space-x-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    <input type="checkbox" className={`w-4 h-4 rounded ${isDark ? 'bg-gray-700 border-gray-600' : 'border-gray-300'} text-blue-600`} />
                    <span>Remember me</span>
                  </label>
                  <button type="button" className={`font-medium ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}>
                    Forgot password?
                  </button>
                </div>
              </>
            )}

            {step === 'totp' && (
              <>
                <div className="space-y-2">
                  <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Enter 6-digit authenticator code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                    className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    placeholder="Enter code"
                  />
                </div>

                <div className="space-y-2">
                  <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Or use a recovery code
                  </label>
                  <input
                    type="text"
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value.trim())}
                    className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    placeholder="One-time recovery code"
                  />
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Recovery codes are single-use; prefer your authenticator app.
                  </p>
                </div>
              </>
            )}

            {step === 'setup' && (
              <>
                {setupData?.qrCodeDataURL && (
                  <div className={`p-4 rounded-xl border ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'}`}>
                    <p className={`font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Scan this QR with Google Authenticator
                    </p>
                    <div className="flex items-center space-x-4">
                      <img src={setupData.qrCodeDataURL} alt="Authenticator QR" className="w-32 h-32 rounded-lg border border-gray-200" />
                      <div className="text-sm space-y-2">
                        <p className={isDark ? 'text-gray-300' : 'text-gray-700'}>Or enter this key manually:</p>
                        <div className={`px-3 py-2 rounded-lg font-mono text-sm break-all ${isDark ? 'bg-gray-800 text-gray-100' : 'bg-white border border-gray-200 text-gray-900'}`}>
                          {setupData.base32}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Enter the 6-digit code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                    className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    placeholder="Enter 6-digit code"
                  />
                </div>

                {setupData?.recoveryCodes?.length ? (
                  <div className={`border rounded-xl p-4 ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-blue-50'}`}>
                    <p className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Recovery codes (store safely)</p>
                    <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                      {setupData.recoveryCodes.map((rc) => (
                        <div key={rc} className={`px-3 py-2 rounded-lg ${isDark ? 'bg-gray-800 text-gray-100' : 'bg-white border border-gray-200 text-gray-900'}`}>
                          {rc}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold transition ${
                loading
                  ? isDark
                    ? 'bg-blue-700/50 text-gray-400'
                    : 'bg-blue-600/50 text-gray-500'
                  : isDark
                  ? 'bg-blue-700 hover:bg-blue-600 text-white shadow-lg shadow-blue-900'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200'
              }`}
            >
              {loading
                ? step === 'credentials'
                  ? 'Signing in...'
                  : 'Verifying...'
                : step === 'credentials'
                ? 'Sign in securely'
                : step === 'totp'
                ? 'Verify and continue'
                : 'Verify authenticator'}
            </button>
          </form>

          <div className={`mt-8 pt-6 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <p className={`text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              New here?{' '}
              <button
                type="button"
                onClick={() => navigate('/create-account')}
                className={`font-semibold transition ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
              >
                Create a free account
              </button>
            </p>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => navigate('/')}
              className={`inline-flex items-center space-x-1 text-sm font-medium transition ${isDark ? 'text-gray-500 hover:text-blue-400' : 'text-gray-500 hover:text-blue-600'}`}
            >
              <span>←</span>
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
