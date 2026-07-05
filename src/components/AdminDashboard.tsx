import React, { useState, useEffect } from 'react';
import { 
  Shield, Users, Briefcase, Trash2, Settings, BarChart2, CheckCircle, 
  Search, Key, AlertTriangle, Activity, Database, Server,
  Mail, Copy, Check
} from 'lucide-react';
import { User, Job, Candidate, PlatformStats } from '../types';

interface AdminDashboardProps {
  token: string;
  user: { id: string; email: string; name: string };
  onLogout: () => void;
}

export default function AdminDashboard({ token, user, onLogout }: AdminDashboardProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'jobs' | 'system'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [systemLogs, setSystemLogs] = useState<string[]>([
    'System initialization successful.',
    'Mounted local database schema with default seed entities.',
    'Registered server-side Gemini AI core agents (User-Agent: aistudio-build).'
  ]);

  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Users
      const uRes = await fetch('/api/admin/users', { headers });
      const uData = await uRes.json();
      setUsers(uData);

      // Candidates
      const cRes = await fetch('/api/candidates');
      const cData = await cRes.json();
      setCandidates(cData);

      // Jobs
      const jRes = await fetch('/api/jobs');
      const jData = await jRes.json();
      setJobs(jData);

      // Stats
      const sRes = await fetch('/api/analytics/stats');
      const sData = await sRes.json();
      setStats(sData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this user profile? This action deletes linked candidate/recruiter metrics.')) return;
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Delete failed');
      
      setSystemLogs(prev => [`Deleted user ${id} and synchronized accounts.`, ...prev]);
      await fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!confirm('Are you sure you want to delete this job posting?')) return;
    try {
      const response = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Delete failed');
      
      setSystemLogs(prev => [`Deleted job opening ${id}.`, ...prev]);
      await fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center gap-2">
            <Shield className="h-6 w-6 text-pink-400" />
            <span className="font-bold text-lg text-white">TalentAI Admin</span>
          </div>
          
          <div className="p-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-full bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-300 font-bold uppercase">
                A
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white leading-snug">{user.name}</h4>
                <span className="text-xs text-pink-400 font-medium">Platform Admin</span>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            <button
              id="admin-tab-users"
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'users' 
                  ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" /> Manage User Nodes
            </button>
            <button
              id="admin-tab-jobs"
              onClick={() => setActiveTab('jobs')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'jobs' 
                  ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Briefcase className="h-4 w-4" /> System Job Postings
            </button>
            <button
              id="admin-tab-system"
              onClick={() => setActiveTab('system')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'system' 
                  ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Activity className="h-4 w-4" /> Server Diagnostics
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            id="admin-logout"
            onClick={onLogout}
            className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-lg active:scale-95 transition-all"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-5 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {activeTab === 'users' && 'Manage Platform Directories'}
              {activeTab === 'jobs' && 'Review Global Positions'}
              {activeTab === 'system' && 'Node System Diagnostics'}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {activeTab === 'users' && 'Inspect user emails, role directories, and handle node accounts.'}
              {activeTab === 'jobs' && 'Oversee and audit corporate job openings listed on the platform.'}
              {activeTab === 'system' && 'Monitor Gemini server telemetry, database logs, and activity state ratios.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-semibold">
            <Shield className="h-3.5 w-3.5" /> root@talentai-core
          </div>
        </div>

        {/* Global Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Candidates Matrix</span>
              <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalCandidates}</h2>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Openings</span>
              <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalJobs}</h2>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Job Submissions</span>
              <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalApplications}</h2>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Registered Recruiters</span>
              <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalRecruiters}</h2>
            </div>
          </div>
        )}

        {/* TAB 1: USERS DIRECTORY */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                id="admin-search-users"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email or role..."
                className="block w-full pl-10 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-500/10 text-xs"
              />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="min-w-full divide-y divide-slate-800 text-left">
                <thead className="bg-slate-950 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">User Details</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Security Role</th>
                    <th className="px-6 py-4">Created Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-slate-850/40 transition-colors">
                      <td className="px-6 py-4 font-bold text-white">{u.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <a 
                            href={`mailto:${u.email}`} 
                            className="hover:text-indigo-400 hover:underline transition-colors font-medium text-slate-300"
                            title={`Email ${u.name}`}
                          >
                            {u.email}
                          </a>
                          <button 
                            onClick={() => handleCopyEmail(u.email)}
                            className="p-0.5 rounded bg-slate-800/40 hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-all flex items-center justify-center"
                            title="Copy email to clipboard"
                          >
                            {copiedEmail === u.email ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          </button>
                          {copiedEmail === u.email && (
                            <span className="text-[9px] text-emerald-400 font-medium animate-fade-in">Copied!</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                          u.role === 'admin' ? 'bg-pink-500/10 text-pink-400 border-pink-500/20' :
                          u.role === 'recruiter' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                          'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right">
                        {u.role !== 'admin' ? (
                          <button
                            id={`delete-user-${u.id}`}
                            onClick={() => handleDeleteUser(u.id)}
                            className="text-slate-400 hover:text-red-400 p-1 bg-slate-950 border border-slate-800 rounded hover:border-red-500/20 active:scale-95 transition-all inline-flex items-center justify-center"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span className="text-slate-600 text-[10px] uppercase font-mono">Protected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: SYSTEM JOBS OVERSEE */}
        {activeTab === 'jobs' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="min-w-full divide-y divide-slate-800 text-left">
              <thead className="bg-slate-950 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Job Title</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
                {jobs.map(j => (
                  <tr key={j.id} className="hover:bg-slate-850/40 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <h4 className="font-bold text-white text-sm">{j.title}</h4>
                        <span className="text-[10px] text-slate-500">{j.salary}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{j.department}</td>
                    <td className="px-6 py-4">{j.location}</td>
                    <td className="px-6 py-4">{j.type}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        id={`admin-delete-job-${j.id}`}
                        onClick={() => handleDeleteJob(j.id)}
                        className="text-slate-400 hover:text-red-400 p-1 bg-slate-950 border border-slate-800 rounded hover:border-red-500/20 active:scale-95 transition-all inline-flex items-center justify-center"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}

                {jobs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500 italic">No job openings created yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: SYSTEM DIAGNOSTICS */}
        {activeTab === 'system' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="col-span-1 lg:col-span-2 space-y-6">
              {/* Telemetry diagnostics */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2"><Database className="h-5 w-5 text-indigo-400" /> Platform Operational Telemetry</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Database Engine</span>
                    <h4 className="text-sm font-extrabold text-indigo-400 mt-1">Local Schema JSON</h4>
                  </div>
                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-500">AI Framework</span>
                    <h4 className="text-sm font-extrabold text-purple-400 mt-1">@google/genai</h4>
                  </div>
                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Active Port</span>
                    <h4 className="text-sm font-extrabold text-pink-400 mt-1">Port 3000</h4>
                  </div>
                </div>
              </div>

              {/* Server activity logs console */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2"><Server className="h-5 w-5 text-emerald-400" /> Server Active Events Console</h3>
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl font-mono text-xs text-slate-400 space-y-2.5 max-h-60 overflow-y-auto leading-relaxed">
                  {systemLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-2">
                      <span className="text-slate-600">[{new Date().toLocaleTimeString()}]</span>
                      <span className="text-slate-300">{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Health indicators sidebar */}
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-base font-bold text-white mb-4">Node Health Indexes</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Gemini API Gateway</span>
                    <span className="text-white font-bold">ONLINE</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Database Read State</span>
                    <span className="text-white font-bold">100% SUCCESS</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Express API Router</span>
                    <span className="text-white font-bold">ONLINE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
