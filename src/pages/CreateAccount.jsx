import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Rocket, Mail, Lock, User, ShieldCheck, KeyRound, Smartphone, Moon, Sun } from 'lucide-react';
import { authAPI } from '../services/api';

export default function CreateAccount() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('signup');
  const [setupData, setSetupData] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (step === 'signup') {
        if (!name || !email || !password || !confirm) {
          setError('Please fill in all fields');
          setLoading(false);
          return;
        }

        if (password !== confirm) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        const response = await authAPI.signup(name, email, password, confirm);
        setSetupData({
          setupToken: response.data.setupToken,
          qrCodeDataURL: response.data.qrCodeDataURL,
          base32: response.data.base32,
          recoveryCodes: response.data.recoveryCodes || [],
        });
        setVerificationCode('');
        setStep('verify');
      } else {
        if (!verificationCode) {
          setError('Enter the 6-digit code from your authenticator app');
          setLoading(false);
          return;
        }

        const response = await authAPI.verifySetup(verificationCode, setupData.setupToken);
        const { token, user } = response.data;
        
        if (!user.emailVerified) {
          setError('Email verification failed. Please try again.');
          setLoading(false);
          return;
        }
        
        localStorage.setItem('token', token);
        login(user, token);
        navigate('/dashboard');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Error creating account. Please try again.';
      console.error('Signup error:', err);
      
      // Provide specific guidance for TOTP errors
      if (step === 'verify' && err.response?.status === 500) {
        setError('Unable to verify authenticator code. Check that your device clock is synchronized with Google Authenticator.');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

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
      <div className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-start">
        <div className="space-y-6">
          <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full border font-medium ${isDark ? 'bg-blue-900/30 border-blue-700 text-blue-300' : 'bg-blue-100 border-blue-200 text-blue-700'}`}>
            <ShieldCheck className="w-4 h-4" />
            <span>Intern-only enrollment with 2FA</span>
          </div>
          <h1 className={`text-4xl md:text-5xl font-bold leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {step === 'signup' ? 'Create your intern account' : 'Secure your account with Google Authenticator'}
          </h1>
          <p className={`text-lg max-w-xl ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            {step === 'signup'
              ? 'Get instant access to your tasks, mentors, and program updates. Admin and mentor accounts are created by program owners.'
              : 'Scan the QR code with Google Authenticator, enter the 6-digit code, and store your recovery codes in a safe place.'}
          </p>
          <ul className={`space-y-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            <li className="flex items-start space-x-3">
              <div className="w-3 h-3 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
              <span>Built-in access control: interns only for self-signup.</span>
            </li>
            <li className="flex items-start space-x-3">
              <div className="w-3 h-3 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
              <span>Two-factor authentication enforced at first sign-in.</span>
            </li>
            <li className="flex items-start space-x-3">
              <div className="w-3 h-3 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
              <span>Recovery codes are one-time use—store them securely.</span>
            </li>
          </ul>
        </div>

        <div className={`border rounded-2xl shadow-xl p-8 md:p-10 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center space-x-3 mb-8">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${isDark ? 'bg-blue-700 shadow-blue-900' : 'bg-blue-600 shadow-blue-200'}`}>
              <Rocket className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className={`text-sm font-semibold ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>Intern Management System</p>
              <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {step === 'signup' ? 'Create account' : 'Verify authenticator'}
              </h2>
            </div>
          </div>

          {error && (
            <div className={`border px-4 py-3 rounded-lg text-sm mb-4 ${isDark ? 'bg-red-900/30 border-red-700 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
              {error}
            </div>
          )}

          {step === 'signup' ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Full name</label>
                <div className="relative">
                  <User className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    placeholder="Your full name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Email address</label>
                <div className="relative">
                  <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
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
                    className={`w-full pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    placeholder="Create a password"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Confirm password</label>
                <div className="relative">
                  <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    placeholder="Confirm your password"
                  />
                </div>
              </div>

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
                {loading ? 'Creating account...' : 'Create intern account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {setupData?.qrCodeDataURL && (
                <div className={`p-4 rounded-xl border ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'}`}>
                  <div className="flex items-center space-x-3 mb-3">
                    <Smartphone className={`w-5 h-5 ${isDark ? 'text-blue-300' : 'text-blue-600'}`} />
                    <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Scan with Google Authenticator</p>
                  </div>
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
                  6-digit code from your authenticator
                </label>
                <div className="relative">
                  <KeyRound className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                    className={`w-full pl-12 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    placeholder="Enter 6-digit code"
                  />
                </div>
              </div>

              {setupData?.recoveryCodes?.length ? (
                <div className={`border rounded-xl p-4 ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-blue-50'}`}>
                  <p className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Recovery codes (store safely)</p>
                  <p className={`text-sm mb-3 ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                    Each code works once if you lose your authenticator device.
                  </p>
                  <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                    {setupData.recoveryCodes.map((code) => (
                      <div key={code} className={`px-3 py-2 rounded-lg ${isDark ? 'bg-gray-800 text-gray-100' : 'bg-white border border-gray-200 text-gray-900'}`}>
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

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
                {loading ? 'Verifying...' : 'Verify and sign in securely'}
              </button>
            </form>
          )}

          <div className={`mt-8 pt-6 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <p className={`text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className={`font-semibold transition ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
              >
                Sign in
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
