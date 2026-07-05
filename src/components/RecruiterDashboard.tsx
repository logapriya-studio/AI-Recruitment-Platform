import React, { useState, useEffect } from 'react';
import { 
  Users, Briefcase, Plus, Search, Calendar, Star, CheckCircle, 
  XCircle, Filter, ChevronRight, BarChart2, TrendingUp, AlertCircle, 
  MapPin, DollarSign, ArrowRight, Eye, Code, Award, HelpCircle,
  Mail, Copy, Check
} from 'lucide-react';
import { Candidate, Job, Application } from '../types';

interface RecruiterDashboardProps {
  token: string;
  user: { id: string; email: string; name: string };
  onLogout: () => void;
}

export default function RecruiterDashboard({ token, user, onLogout }: RecruiterDashboardProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<any>(null);

  const [activeTab, setActiveTab] = useState<'applicants' | 'jobs' | 'analytics'>('applicants');

  // Modal / Create Job state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDept, setJobDept] = useState('Engineering');
  const [jobLoc, setJobLoc] = useState('Remote');
  const [jobType, setJobType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Remote'>('Remote');
  const [jobDesc, setJobDesc] = useState('');
  const [jobSalary, setJobSalary] = useState('$120k - $145k');
  const [jobReqs, setJobReqs] = useState('');

  // Selected applicant details modal
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedAppAssessments, setSelectedAppAssessments] = useState<any[]>([]);

  // Filtering & Sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJobId, setFilterJobId] = useState('');
  const [sortOrder, setSortOrder] = useState<'rank' | 'date'>('rank');

  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Candidates
      const cRes = await fetch('/api/candidates');
      const cData = await cRes.json();
      setCandidates(cData);

      // Jobs
      const jRes = await fetch('/api/jobs');
      const jData = await jRes.json();
      setJobs(jData);

      // Applications
      const aRes = await fetch('/api/applications');
      const aData = await aRes.json();
      setApplications(aData);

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

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: jobTitle,
          department: jobDept,
          location: jobLoc,
          type: jobType,
          description: jobDesc,
          requirements: jobReqs,
          salary: jobSalary
        })
      });

      if (!response.ok) throw new Error('Failed to create job');
      
      // Reset form & reload
      setJobTitle('');
      setJobDesc('');
      setJobReqs('');
      setShowCreateModal(false);
      await fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleStatusAction = async (candId: string, status: 'shortlisted' | 'rejected') => {
    try {
      const response = await fetch('/api/candidates/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ candidateId: candId, status })
      });

      if (!response.ok) throw new Error('Action failed');
      
      if (selectedApp && selectedCandidate && selectedCandidate.id === candId) {
        setSelectedCandidate({ ...selectedCandidate, status });
        setSelectedApp({ ...selectedApp, status: status === 'shortlisted' ? 'shortlisted' : 'rejected' });
      }

      await fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleViewDetails = async (app: Application, cand: Candidate) => {
    setSelectedApp(app);
    setSelectedCandidate(cand);
    setSelectedAppAssessments([]);

    try {
      const res = await fetch(`/api/assessments/application/${app.id}`);
      const data = await res.json();
      setSelectedAppAssessments(data);
    } catch (e) {
      console.error(e);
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
      await fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  // Process Applicants list based on searches, job filters, and sort options
  const processedApplicants = applications
    .map(app => {
      const cand = candidates.find(c => c.id === app.candidateId);
      const job = jobs.find(j => j.id === app.jobId);
      return { app, cand, job };
    })
    .filter(item => item.cand && item.job)
    .filter(item => {
      if (filterJobId && item.app.jobId !== filterJobId) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchesName = item.cand!.name.toLowerCase().includes(term);
        const matchesSkills = item.cand!.skills.some(s => s.toLowerCase().includes(term));
        const matchesJobTitle = item.job!.title.toLowerCase().includes(term);
        return matchesName || matchesSkills || matchesJobTitle;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === 'rank') {
        return b.app.aiMatchScore - a.app.aiMatchScore;
      } else {
        return new Date(b.app.appliedDate).getTime() - new Date(a.app.appliedDate).getTime();
      }
    });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center gap-2">
            <Users className="h-6 w-6 text-purple-400" />
            <span className="font-bold text-lg text-white">TalentAI Recruiter</span>
          </div>
          
          <div className="p-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-300 font-bold uppercase">
                {user.name.charAt(0)}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white leading-snug">{user.name}</h4>
                <span className="text-xs text-purple-400 font-medium">Platform Recruiter</span>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            <button
              id="rec-tab-applicants"
              onClick={() => setActiveTab('applicants')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'applicants' 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" /> View Applicants ({applications.length})
            </button>
            <button
              id="rec-tab-jobs"
              onClick={() => setActiveTab('jobs')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'jobs' 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Briefcase className="h-4 w-4" /> Manage Jobs ({jobs.length})
            </button>
            <button
              id="rec-tab-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'analytics' 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <BarChart2 className="h-4 w-4" /> Platform Analytics
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            id="recruiter-logout"
            onClick={onLogout}
            className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-lg active:scale-95 transition-all"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        
        {/* UPPER STATUS BAR */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-5 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {activeTab === 'applicants' && 'AI Applicant Ranking Board'}
              {activeTab === 'jobs' && 'Active Job Postings'}
              {activeTab === 'analytics' && 'Recruitment Stats & Pipelines'}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {activeTab === 'applicants' && 'Interact with candidate profiles ranked with Gemini AI Agents.'}
              {activeTab === 'jobs' && 'Review structural specs, requirements, and update open positions.'}
              {activeTab === 'analytics' && 'Review average match indexes, ratios, and candidate status distributions.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'jobs' && (
              <button
                id="create-job-button"
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-lg shadow-lg shadow-purple-600/15 transition-all"
              >
                <Plus className="h-4 w-4" /> Post New Job
              </button>
            )}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold">
              <Star className="h-3.5 w-3.5" /> AI Engine Online
            </div>
          </div>
        </div>

        {/* TAB 1: APPLICANTS LEADERBOARD */}
        {activeTab === 'applicants' && (
          <div className="space-y-6">
            {/* Filter Hub */}
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  id="applicant-search"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search name, skill, or job..."
                  className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/10 text-xs"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-stretch sm:items-center">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-500" />
                  <select
                    id="filter-job"
                    value={filterJobId}
                    onChange={(e) => setFilterJobId(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  >
                    <option value="">All Job Positions</option>
                    {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold shrink-0">Sort By</span>
                  <button
                    id="sort-ai-rank"
                    onClick={() => setSortOrder('rank')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      sortOrder === 'rank' 
                        ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    AI Match Rank
                  </button>
                  <button
                    id="sort-date"
                    onClick={() => setSortOrder('date')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      sortOrder === 'date' 
                        ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    Apply Date
                  </button>
                </div>
              </div>
            </div>

            {/* Applicant Grid/Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="min-w-full divide-y divide-slate-800 text-left">
                <thead className="bg-slate-950 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Applicant</th>
                    <th className="px-6 py-4">Target Job</th>
                    <th className="px-6 py-4 text-center">AI Match Score</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Evaluation Logs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {processedApplicants.map(({ app, cand, job }) => (
                    <tr key={app.id} className="hover:bg-slate-850/40 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <h4 className="font-bold text-white text-sm">{cand!.name}</h4>
                          <div className="flex items-center gap-1.5 mt-0.5 text-slate-500 text-[11px]">
                            <a 
                              href={`mailto:${cand!.email}`} 
                              className="hover:text-indigo-400 hover:underline transition-colors font-medium text-slate-400"
                              title={`Email ${cand!.name}`}
                            >
                              {cand!.email}
                            </a>
                            <button 
                              onClick={() => handleCopyEmail(cand!.email)}
                              className="p-0.5 rounded bg-slate-800/40 hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-all flex items-center justify-center"
                              title="Copy email to clipboard"
                            >
                              {copiedEmail === cand!.email ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                            </button>
                            {copiedEmail === cand!.email && (
                              <span className="text-[9px] text-emerald-400 font-medium">Copied!</span>
                            )}
                            <span>· Exp: {cand!.experienceYears} yrs</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <span className="font-semibold text-slate-200">{job!.title}</span>
                          <span className="text-[10px] text-purple-400 font-semibold block mt-0.5">{job!.department}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center justify-center h-8 w-12 rounded-lg font-bold ${
                          app.aiMatchScore >= 85 ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                          app.aiMatchScore >= 70 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          {app.aiMatchScore}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${
                          app.status === 'shortlisted' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' :
                          app.status === 'rejected' ? 'bg-red-500/10 text-red-400 border-red-500/25' :
                          'bg-indigo-500/10 text-indigo-400 border-indigo-500/25'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          id={`view-detail-${app.id}`}
                          onClick={() => handleViewDetails(app, cand!)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 hover:text-purple-300 bg-purple-500/5 hover:bg-purple-500/10 px-3 py-1.5 border border-purple-500/10 rounded-lg active:scale-95 transition-all"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Matrix
                        </button>
                      </td>
                    </tr>
                  ))}

                  {processedApplicants.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-500 italic">No applicants found matching the filters.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE JOBS */}
        {activeTab === 'jobs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map(job => {
              const appCount = applications.filter(a => a.jobId === job.id).length;
              return (
                <div key={job.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-800 text-slate-400 border border-slate-700/50">{job.department}</span>
                      <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">{job.title}</h3>
                    <p className="text-slate-400 text-xs leading-relaxed line-clamp-4 mb-4">{job.description}</p>
                    
                    <div className="space-y-1.5 mb-6 text-xs text-slate-400">
                      <div className="font-bold text-slate-300">Requirements:</div>
                      <div className="flex flex-wrap gap-1">
                        {job.requirements.map((req, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-950 text-indigo-400 rounded text-[10px] border border-indigo-500/10">{req}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">Submissions</span>
                      <span className="text-sm font-extrabold text-white">{appCount} Candidates</span>
                    </div>
                    <button
                      id={`delete-job-${job.id}`}
                      onClick={() => handleDeleteJob(job.id)}
                      className="px-3 py-1.5 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 text-xs font-bold text-red-400 rounded-lg transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}

            {jobs.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-500 italic">No job descriptions generated. Press Post New Job to spin one.</div>
            )}
          </div>
        )}

        {/* TAB 3: ANALYTICS DASHBOARD */}
        {activeTab === 'analytics' && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Candidates</span>
                <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalCandidates}</h2>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Jobs</span>
                <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalJobs}</h2>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Submissions</span>
                <h2 className="text-3xl font-extrabold text-white mt-2">{stats.totalApplications}</h2>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Average Match Index</span>
                <h2 className="text-3xl font-extrabold text-indigo-400 mt-2">{stats.averageMatchScore}%</h2>
              </div>
            </div>

            {/* Custom SVG/CSS Pipeline Visualization */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-6">Candidate Pipeline Status</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
                    <span>Applied ({stats.applicationsByStatus.applied})</span>
                    <span>{Math.round((stats.applicationsByStatus.applied / stats.totalApplications) * 100 || 0)}%</span>
                  </div>
                  <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${(stats.applicationsByStatus.applied / stats.totalApplications) * 100 || 0}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
                    <span>Shortlisted / Screening ({stats.applicationsByStatus.shortlisted})</span>
                    <span>{Math.round((stats.applicationsByStatus.shortlisted / stats.totalApplications) * 100 || 0)}%</span>
                  </div>
                  <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${(stats.applicationsByStatus.shortlisted / stats.totalApplications) * 100 || 0}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
                    <span>Rejected / Terminated ({stats.applicationsByStatus.rejected})</span>
                    <span>{Math.round((stats.applicationsByStatus.rejected / stats.totalApplications) * 100 || 0)}%</span>
                  </div>
                  <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full transition-all duration-500" style={{ width: `${(stats.applicationsByStatus.rejected / stats.totalApplications) * 100 || 0}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: CREATE JOB POSITION */}
        {showCreateModal && (
          <div id="create-job-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-1.5"><Briefcase className="h-5 w-5 text-purple-400" /> Post Structural Opening</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white font-bold">✕</button>
              </div>

              <form onSubmit={handleCreateJob} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Job Title</label>
                  <input
                    id="modal-job-title"
                    type="text"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Senior Full-Stack Developer"
                    className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Department</label>
                    <input
                      id="modal-job-dept"
                      type="text"
                      required
                      value={jobDept}
                      onChange={(e) => setJobDept(e.target.value)}
                      className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Location</label>
                    <input
                      id="modal-job-loc"
                      type="text"
                      required
                      value={jobLoc}
                      onChange={(e) => setJobLoc(e.target.value)}
                      className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Salary Bracket</label>
                    <input
                      id="modal-job-salary"
                      type="text"
                      required
                      value={jobSalary}
                      onChange={(e) => setJobSalary(e.target.value)}
                      className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Position Type</label>
                    <select
                      id="modal-job-type"
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value as any)}
                      className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Job Description</label>
                  <textarea
                    id="modal-job-desc"
                    rows={4}
                    required
                    value={jobDesc}
                    onChange={(e) => setJobDesc(e.target.value)}
                    placeholder="Summarize the day-to-day requirements and project impact..."
                    className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1.5">Skills Required (Comma separated)</label>
                  <input
                    id="modal-job-reqs"
                    type="text"
                    required
                    value={jobReqs}
                    onChange={(e) => setJobReqs(e.target.value)}
                    placeholder="React, TypeScript, Node.js, Express, Tailwind CSS, SQL"
                    className="block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs"
                  />
                </div>

                <button
                  id="modal-job-submit"
                  type="submit"
                  className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white rounded-lg active:scale-95 transition-all"
                >
                  Generate Job Position
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: SELECTED APPLICANT EVALUATION DETAIL */}
        {selectedApp && selectedCandidate && (
          <div id="applicant-detail-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-5">
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedCandidate.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                    <Mail className="h-3.5 w-3.5 text-slate-500" />
                    <a 
                      id="modal-candidate-email"
                      href={`mailto:${selectedCandidate.email}`} 
                      className="hover:text-indigo-400 hover:underline transition-colors font-semibold text-slate-300"
                      title={`Email ${selectedCandidate.name}`}
                    >
                      {selectedCandidate.email}
                    </a>
                    <button 
                      onClick={() => handleCopyEmail(selectedCandidate.email)}
                      className="p-1 rounded bg-slate-800/40 hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-all flex items-center justify-center"
                      title="Copy email to clipboard"
                    >
                      {copiedEmail === selectedCandidate.email ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    </button>
                    {copiedEmail === selectedCandidate.email && (
                      <span className="text-[10px] text-emerald-400 font-medium animate-fade-in">Copied!</span>
                    )}
                    <span>· Phone: {selectedCandidate.phone || 'N/A'}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-white font-bold">✕</button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Side: Candidate Profile Card */}
                <div className="space-y-4">
                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2.5">Candidate Resume Profile</h4>
                    <div className="space-y-3 text-xs text-slate-400">
                      <div><span className="font-semibold text-slate-300">Experience:</span> {selectedCandidate.experienceYears} Years</div>
                      <div><span className="font-semibold text-slate-300">Education:</span> {selectedCandidate.education || 'CS Foundations'}</div>
                      <div>
                        <span className="font-semibold text-slate-300 block mb-1">Extracted Skill Matrix:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedCandidate.skills.map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-slate-900 text-slate-300 border border-slate-850 rounded text-[10px]">{s}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-300 block mb-1">Portfolio Anchors:</span>
                        <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-500">
                          {selectedCandidate.projects.map((p, idx) => <li key={idx} className="truncate">{p}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Hiring State Action</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        id="modal-shortlist-action"
                        onClick={() => handleStatusAction(selectedCandidate.id, 'shortlisted')}
                        disabled={selectedCandidate.status === 'shortlisted'}
                        className="flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15 rounded-lg border border-emerald-500/20 active:scale-95 transition-all disabled:opacity-50"
                      >
                        <CheckCircle className="h-4 w-4" /> Shortlist
                      </button>
                      <button
                        id="modal-reject-action"
                        onClick={() => handleStatusAction(selectedCandidate.id, 'rejected')}
                        disabled={selectedCandidate.status === 'rejected'}
                        className="flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/15 rounded-lg border border-red-500/20 active:scale-95 transition-all disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" /> Reject
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Side: AI Evaluators Dashboard */}
                <div className="col-span-1 lg:col-span-2 space-y-6">
                  {/* Matching Agent Output */}
                  <div className="bg-slate-950 p-5 border border-slate-800 rounded-xl">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
                      <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1">
                        <Star className="h-4 w-4" /> AI Recommendation Report (Candidate Matching Agent)
                      </h4>
                      <span className="text-lg font-extrabold text-white">{selectedApp.aiMatchScore}%</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      "{selectedApp.aiMatchExplanation}"
                    </p>
                  </div>

                  {/* Coding & Dialog Interview Evaluations logs */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Interactive Assessment Room Logs</h4>
                    {selectedAppAssessments.length === 0 ? (
                      <div className="p-4 bg-slate-950/40 text-center text-xs text-slate-500 border border-slate-800/50 rounded-xl">
                        No active assessment records have been completed by the candidate yet.
                      </div>
                    ) : (
                      selectedAppAssessments.map(as => (
                        <div key={as.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                            <span className="text-xs font-bold text-white capitalize flex items-center gap-1.5">
                              {as.type === 'coding' ? <Code className="h-4 w-4 text-indigo-400" /> : <Award className="h-4 w-4 text-pink-400" />}
                              {as.subType} Test Room
                            </span>
                            <span className="text-xs font-bold text-indigo-400">Score: {as.score}/100</span>
                          </div>

                          {as.type === 'coding' && as.scores && (
                            <div className="grid grid-cols-3 gap-2.5 text-[10px] font-mono text-slate-400 bg-slate-900 p-2.5 rounded border border-slate-850">
                              <div><span className="text-slate-500">Correctness:</span> {as.scores.correctnessScore}%</div>
                              <div><span className="text-slate-500">Time:</span> {as.scores.timeComplexity}</div>
                              <div><span className="text-slate-500">Space:</span> {as.scores.spaceComplexity}</div>
                            </div>
                          )}

                          <div className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-850">
                            <span className="font-bold text-slate-400 block mb-1">AI Evaluator Feedback:</span>
                            {as.feedback}
                          </div>
                        </div>
                      ))
                    )}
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
