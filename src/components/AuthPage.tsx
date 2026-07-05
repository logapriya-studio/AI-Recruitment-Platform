import React, { useState } from 'react';
import { Mail, Lock, User, Briefcase, Key, Shield, ArrowLeft } from 'lucide-react';

interface AuthPageProps {
  onBack: () => void;
  onLoginSuccess: (token: string, user: { id: string; email: string; name: string; role: string }) => void;
}

export default function AuthPage({ onBack, onLoginSuccess }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('password');
  const [role, setRole] = useState<'candidate' | 'recruiter' | 'admin'>('candidate');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Google Sign-In States
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleStep, setGoogleStep] = useState<'choose' | 'register'>('choose');
  const [selectedGoogleEmail, setSelectedGoogleEmail] = useState('');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [isUsingCustomEmail, setIsUsingCustomEmail] = useState(false);
  
  // Register step states
  const [googleName, setGoogleName] = useState('');
  const [googleRole, setGoogleRole] = useState<'candidate' | 'recruiter' | 'admin'>('candidate');
  const [googleCompany, setGoogleCompany] = useState('');
  const [googleError, setGoogleError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const url = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin 
      ? { email, password }
      : { email, password, name, role, company };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failure.');
      }

      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Connecting to server failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (presetEmail: string) => {
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: presetEmail, password: 'password' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Quick login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectGoogleAccount = async (emailToUse: string, displayName: string = '') => {
    setGoogleError('');
    setGoogleLoading(true);
    try {
      // 1. Try to login
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToUse, password: 'password' }),
      });
      const data = await response.json();
      
      if (response.ok) {
        onLoginSuccess(data.token, data.user);
        setShowGoogleModal(false);
      } else if (response.status === 401 && data.error === 'User not found.') {
        // Account needs to be created
        setSelectedGoogleEmail(emailToUse);
        setGoogleName(displayName || emailToUse.split('@')[0]);
        setGoogleStep('register');
      } else {
        throw new Error(data.error || 'Google Sign-In failed.');
      }
    } catch (err: any) {
      setGoogleError(err.message || 'Error connecting to Google authentication.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleError('');
    setGoogleLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: selectedGoogleEmail,
          password: 'password',
          name: googleName,
          role: googleRole,
          company: googleRole === 'recruiter' ? googleCompany : undefined
        }),
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Google Registration failed.');
      }
      
      onLoginSuccess(data.token, data.user);
      setShowGoogleModal(false);
    } catch (err: any) {
      setGoogleError(err.message || 'Could not complete registration.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div id="auth-page" className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-white">
      <div className="absolute top-6 left-6">
        <button 
          id="auth-back"
          onClick={onBack}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition-all"
        >
          <ArrowLeft className="h-4 w-4" /> Return Home
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-indigo-400">
          <Briefcase className="h-12 w-12" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          {isLogin ? 'Sign in to TalentAI' : 'Create an account'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          {isLogin ? "Don't have an account?" : "Already registered?"}{' '}
          <button 
            id="auth-toggle-view"
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="font-medium text-indigo-400 hover:text-indigo-300 underline"
          >
            {isLogin ? 'Register now' : 'Log in here'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-950 py-8 px-4 border border-slate-800 shadow-xl rounded-2xl sm:px-10">
          {error && (
            <div id="auth-error" className="mb-4 p-3 bg-red-950/50 border border-red-800/80 text-red-300 text-xs rounded-lg font-medium">
              {error}
            </div>
          )}

          {/* Sign in with Google Button */}
          <div className="mb-6">
            <button
              id="google-signin-btn"
              type="button"
              onClick={() => {
                setGoogleStep('choose');
                setGoogleError('');
                setShowGoogleModal(true);
              }}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 border border-slate-800 rounded-lg shadow-sm text-sm font-semibold text-slate-200 bg-slate-900 hover:bg-slate-850 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 active:scale-95 cursor-pointer"
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                <g transform="matrix(1, 0, 0, 1, 0, 0)">
                  <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48c0,-0.33 -0.03,-0.66 -0.09,-0.9z" fill="#4285F4" />
                  <path d="M12,20.5c2.565,0 4.717,-0.85 6.29,-2.3l-3.3,-2.58c-0.915,0.61 -2.087,0.98 -2.99,0.98c-2.3,0 -4.25,-1.56 -4.95,-3.66H3.64v2.66c1.55,3.1 4.75,5.2 8.36,5.2z" fill="#34A853" />
                  <path d="M7.05,12.94c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7s0.1,-1.16 0.28,-1.7V6.88H3.64c-0.6,1.2 -0.94,2.56 -0.94,4c0,1.44 0.34,2.8 0.94,4l3.41,-2.66z" fill="#FBBC05" />
                  <path d="M12,6.54c1.4,0 2.65,0.48 3.64,1.42l2.73,-2.73C16.71,3.75 14.56,3 12,3c-3.61,0 -6.81,2.1 -8.36,5.2l3.41,2.66c0.7,-2.1 2.65,-3.66 4.95,-3.66z" fill="#EA4335" />
                </g>
              </svg>
              <span>{isLogin ? 'Sign in with Google' : 'Sign up with Google'}</span>
            </button>
            <div className="relative mt-6">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-850" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="px-2 bg-slate-950 text-slate-500 font-semibold tracking-wider">
                  Or continue with email
                </span>
              </div>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Full Name</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    placeholder="Alex Rivera"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email address</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  placeholder="name@gmail.com or name@company.com"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 font-semibold">User Role</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    id="role-candidate"
                    type="button"
                    onClick={() => setRole('candidate')}
                    className={`py-2 px-3 border rounded-lg text-xs font-semibold text-center transition-all ${
                      role === 'candidate' 
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' 
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    Candidate
                  </button>
                  <button
                    id="role-recruiter"
                    type="button"
                    onClick={() => setRole('recruiter')}
                    className={`py-2 px-3 border rounded-lg text-xs font-semibold text-center transition-all ${
                      role === 'recruiter' 
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' 
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    Recruiter
                  </button>
                  <button
                    id="role-admin"
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`py-2 px-3 border rounded-lg text-xs font-semibold text-center transition-all ${
                      role === 'admin' 
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' 
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    Admin
                  </button>
                </div>
              </div>
            )}

            {!isLogin && role === 'recruiter' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Company Name</label>
                <input
                  id="register-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="block w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  placeholder="NextGen Tech"
                />
              </div>
            )}

            <button
              id="auth-submit"
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 active:scale-95 transition-all disabled:opacity-55"
            >
              {loading ? 'Authenticating...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Quick Login Preset Accounts */}
          <div className="mt-8 border-t border-slate-800 pt-6">
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-widest text-center mb-4">
              Instant Demo Accounts
            </span>
            <div className="space-y-2">
              <button
                id="quick-login-divya"
                type="button"
                onClick={() => handleQuickLogin('divyalogapriya70@gmail.com')}
                className="w-full flex items-center justify-between px-3 py-2 bg-indigo-950/20 hover:bg-indigo-950/40 border border-indigo-900/50 hover:border-indigo-800 rounded-lg text-xs font-medium text-emerald-300 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-emerald-400" />
                  <span>Your Google Account Workspace</span>
                </div>
                <span className="text-slate-400 font-bold">Divya Logapriya</span>
              </button>

              <button
                id="quick-login-candidate"
                type="button"
                onClick={() => handleQuickLogin('candidate@talentai.com')}
                className="w-full flex items-center justify-between px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-medium text-indigo-300 transition-all"
              >
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>Candidate Workspace</span>
                </div>
                <span className="text-slate-500">Alex Rivera</span>
              </button>

              <button
                id="quick-login-recruiter"
                type="button"
                onClick={() => handleQuickLogin('recruiter@talentai.com')}
                className="w-full flex items-center justify-between px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-medium text-purple-300 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  <span>Recruiter Workspace</span>
                </div>
                <span className="text-slate-500">Sophia Sterling</span>
              </button>

              <button
                id="quick-login-admin"
                type="button"
                onClick={() => handleQuickLogin('admin@talentai.com')}
                className="w-full flex items-center justify-between px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-medium text-pink-300 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span>Admin Panel</span>
                </div>
                <span className="text-slate-500">Global Admin</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Google Sign-In Modal */}
      {showGoogleModal && (
        <div id="google-auth-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up">
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950">
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48c0,-0.33 -0.03,-0.66 -0.09,-0.9z" fill="#4285F4" />
                  <path d="M12,20.5c2.565,0 4.717,-0.85 6.29,-2.3l-3.3,-2.58c-0.915,0.61 -2.087,0.98 -2.99,0.98c-2.3,0 -4.25,-1.56 -4.95,-3.66H3.64v2.66c1.55,3.1 4.75,5.2 8.36,5.2z" fill="#34A853" />
                  <path d="M7.05,12.94c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7s0.1,-1.16 0.28,-1.7V6.88H3.64c-0.6,1.2 -0.94,2.56 -0.94,4c0,1.44 0.34,2.8 0.94,4l3.41,-2.66z" fill="#FBBC05" />
                  <path d="M12,6.54c1.4,0 2.65,0.48 3.64,1.42l2.73,-2.73C16.71,3.75 14.56,3 12,3c-3.61,0 -6.81,2.1 -8.36,5.2l3.41,2.66c0.7,-2.1 2.65,-3.66 4.95,-3.66z" fill="#EA4335" />
                </svg>
                <span className="font-bold text-sm text-slate-300">Sign in with Google</span>
              </div>
              <button 
                id="close-google-modal"
                onClick={() => { setShowGoogleModal(false); setGoogleStep('choose'); }} 
                className="text-slate-400 hover:text-white font-bold text-lg transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {googleError && (
                <div className="mb-4 p-3 bg-red-950/50 border border-red-800/80 text-red-300 text-xs rounded-lg font-medium">
                  {googleError}
                </div>
              )}

              {googleStep === 'choose' ? (
                <div>
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-extrabold text-white">Choose an account</h3>
                    <p className="text-xs text-slate-400 mt-1">to continue to TalentAI</p>
                  </div>

                  <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                    {/* User's Actual Email Option */}
                    <button
                      id="google-account-primary"
                      onClick={() => handleSelectGoogleAccount('divyalogapriya70@gmail.com', 'Divya Logapriya')}
                      disabled={googleLoading}
                      className="w-full flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl transition-all text-left"
                    >
                      <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-base shadow-inner uppercase">
                        D
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">Divya Logapriya</p>
                        <p className="text-xs text-slate-400 truncate">divyalogapriya70@gmail.com</p>
                      </div>
                      <span className="text-[10px] text-indigo-400 font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shrink-0">Google</span>
                    </button>

                    {/* Standard Demo Candidate Google Option */}
                    <button
                      id="google-account-demo-candidate"
                      onClick={() => handleSelectGoogleAccount('candidate@talentai.com', 'Alex Rivera')}
                      disabled={googleLoading}
                      className="w-full flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl transition-all text-left"
                    >
                      <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center font-bold text-white text-base shadow-inner uppercase">
                        A
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">Alex Rivera</p>
                        <p className="text-xs text-slate-400 truncate">candidate@talentai.com</p>
                      </div>
                    </button>

                    {/* Standard Demo Recruiter Google Option */}
                    <button
                      id="google-account-demo-recruiter"
                      onClick={() => handleSelectGoogleAccount('recruiter@talentai.com', 'Sophia Sterling')}
                      disabled={googleLoading}
                      className="w-full flex items-center gap-3 p-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl transition-all text-left"
                    >
                      <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-600 flex items-center justify-center font-bold text-white text-base shadow-inner uppercase">
                        S
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">Sophia Sterling</p>
                        <p className="text-xs text-slate-400 truncate">recruiter@talentai.com</p>
                      </div>
                    </button>

                    {/* Custom Account Input Toggle */}
                    {!isUsingCustomEmail ? (
                      <button
                        id="google-use-another-btn"
                        onClick={() => setIsUsingCustomEmail(true)}
                        disabled={googleLoading}
                        className="w-full flex items-center gap-3 p-3 bg-slate-900/40 hover:bg-slate-900 border border-dashed border-slate-800 hover:border-slate-700 rounded-xl transition-all text-left"
                      >
                        <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-400 text-lg">
                          +
                        </div>
                        <p className="text-sm font-semibold text-slate-300">Use another Google account</p>
                      </button>
                    ) : (
                      <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-semibold uppercase text-slate-400">Enter Google Email</label>
                          <button 
                            type="button" 
                            onClick={() => setIsUsingCustomEmail(false)} 
                            className="text-[10px] text-slate-500 hover:text-slate-300 underline font-medium"
                          >
                            Cancel
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="email"
                            placeholder="username@gmail.com"
                            value={customGoogleEmail}
                            onChange={(e) => setCustomGoogleEmail(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (customGoogleEmail.trim() && customGoogleEmail.includes('@')) {
                                handleSelectGoogleAccount(customGoogleEmail.trim());
                              } else {
                                setGoogleError('Please enter a valid Google email.');
                              }
                            }}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold text-white transition-all"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-slate-500 mt-6 leading-relaxed text-center">
                    To continue, Google will share your name, email address, language preference, and profile picture with TalentAI. Refer to TalentAI's Privacy Policy and Terms of Service.
                  </p>
                </div>
              ) : (
                /* Google Register Mode: role selector and name */
                <form onSubmit={handleGoogleRegisterSubmit} className="space-y-4">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-extrabold text-white">Create your TalentAI Account</h3>
                    <p className="text-xs text-slate-400 mt-1">Configure your profile for <span className="font-semibold text-indigo-300">{selectedGoogleEmail}</span></p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={googleName}
                      onChange={(e) => setGoogleName(e.target.value)}
                      className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                      placeholder="Alex Rivera"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Your Role</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setGoogleRole('candidate')}
                        className={`py-2 px-3 border rounded-lg text-xs font-semibold text-center transition-all ${
                          googleRole === 'candidate' 
                            ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' 
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        Candidate
                      </button>
                      <button
                        type="button"
                        onClick={() => setGoogleRole('recruiter')}
                        className={`py-2 px-3 border rounded-lg text-xs font-semibold text-center transition-all ${
                          googleRole === 'recruiter' 
                            ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' 
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        Recruiter
                      </button>
                    </div>
                  </div>

                  {googleRole === 'recruiter' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Company Name</label>
                      <input
                        type="text"
                        required
                        value={googleCompany}
                        onChange={(e) => setGoogleCompany(e.target.value)}
                        className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                        placeholder="NextGen Tech"
                      />
                    </div>
                  )}

                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setGoogleStep('choose')}
                      className="flex-1 py-2 px-4 border border-slate-800 rounded-lg text-xs font-semibold text-slate-400 hover:bg-slate-950 hover:text-white transition-all text-center"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={googleLoading}
                      className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold text-white transition-all text-center disabled:opacity-50"
                    >
                      {googleLoading ? 'Registering...' : 'Register with Google'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
