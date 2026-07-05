import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Phone, Code, BookOpen, Briefcase, FileText, 
  ChevronRight, Calendar, Star, BarChart2, Shield, UploadCloud, 
  MapPin, DollarSign, Search, CheckCircle, ExternalLink, HelpCircle,
  Copy, Check
} from 'lucide-react';
import { Candidate, Job, Application } from '../types';

interface CandidateDashboardProps {
  token: string;
  user: { id: string; email: string; name: string };
  onLogout: () => void;
  onEnterAssessment: (applicationId: string, subType: 'coding' | 'hr' | 'technical') => void;
}

export default function CandidateDashboard({ token, user, onLogout, onEnterAssessment }: CandidateDashboardProps) {
  const [profile, setProfile] = useState<Candidate | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications' | 'resume'>('jobs');
  
  // Resume parsing / upload states
  const [resumeText, setResumeText] = useState('');
  const [selectedJobForParsing, setSelectedJobForParsing] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<any>(null);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [submittingApp, setSubmittingApp] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      // Fetch Candidate Profile
      const pRes = await fetch('/api/candidates/profile', { headers });
      const pData = await pRes.json();
      setProfile(pData);

      // Fetch Jobs
      const jRes = await fetch('/api/jobs');
      const jData = await jRes.json();
      setJobs(jData);

      // Fetch Applications
      const aRes = await fetch('/api/applications/candidate', { headers });
      const aData = await aRes.json();
      setApplications(aData);
    } catch (e) {
      console.error("Error fetching candidate data:", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleApply = async (jobId: string) => {
    setSubmittingApp(jobId);
    try {
      const response = await fetch('/api/applications/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ jobId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Apply failed');
      
      // Refresh applications and candidates
      await fetchData();
    } catch (e: any) {
      alert(e.message || 'Apply failed');
    } finally {
      setSubmittingApp(null);
    }
  };

  const handleResumeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) return;
    setUploading(true);
    setUploadSuccess(null);
    setError('');

    try {
      const response = await fetch('/api/candidates/upload-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          resumeText, 
          jobId: selectedJobForParsing || undefined 
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to parse resume');

      setUploadSuccess(data.evaluation);
      setResumeText('');
      await fetchData();
    } catch (err: any) {
      setError(err.message || 'Parsing error. Verify API key settings.');
    } finally {
      setUploading(false);
    }
  };

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.requirements.some(r => r.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center gap-2">
            <Code className="h-6 w-6 text-indigo-400" />
            <span className="font-bold text-lg text-white">TalentAI Workspace</span>
          </div>
          
          <div className="p-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold uppercase">
                {user.name.charAt(0)}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white leading-snug">{user.name}</h4>
                <span className="text-xs text-indigo-400 font-medium capitalize">{profile?.status || 'Candidate'}</span>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            <button
              id="tab-jobs"
              onClick={() => setActiveTab('jobs')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'jobs' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Briefcase className="h-4 w-4" /> Explore Positions
            </button>
            <button
              id="tab-applications"
              onClick={() => setActiveTab('applications')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'applications' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileText className="h-4 w-4" /> My Applications ({applications.length})
            </button>
            <button
              id="tab-resume"
              onClick={() => setActiveTab('resume')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'resume' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <UploadCloud className="h-4 w-4" /> AI Resume Screen
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            id="candidate-logout"
            onClick={onLogout}
            className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-lg active:scale-95 transition-all"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Header Alert */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-5 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {activeTab === 'jobs' && 'Explore Active Positions'}
              {activeTab === 'applications' && 'Track Submissions & Interviews'}
              {activeTab === 'resume' && 'Gemini Resume Parser & Evaluator'}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {activeTab === 'jobs' && 'Review matching criteria and launch automatic comparisons.'}
              {activeTab === 'applications' && 'Evaluate interview schedules, test scores, and feedback logs.'}
              {activeTab === 'resume' && 'Analyze skill gaps, missing requirements, and match ratios.'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> Sandbox Mode Active
          </div>
        </div>

        {/* PROFILE CRADLE */}
        {profile && activeTab !== 'resume' && (
          <div className="mb-8 p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="p-4 rounded-xl bg-indigo-500/10 text-indigo-400">
                <User className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  {profile.name}
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-semibold border border-slate-700/65">Candidate</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-slate-400 mt-2.5">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-500" />
                    <a 
                      id="profile-email-link"
                      href={`mailto:${profile.email}`} 
                      className="hover:text-indigo-400 hover:underline transition-colors font-medium text-slate-300"
                      title="Send Email"
                    >
                      {profile.email}
                    </a>
                    <button 
                      id="profile-email-copy-btn"
                      onClick={() => handleCopyEmail(profile.email)}
                      className="p-1 rounded bg-slate-800/40 hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-all flex items-center justify-center"
                      title="Copy email to clipboard"
                    >
                      {copiedEmail ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    {copiedEmail && <span className="text-[11px] text-emerald-400 font-medium animate-fade-in">Copied!</span>}
                  </div>
                  <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-500" /> {profile.phone || 'Configure phone...'}</div>
                  <div className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-slate-500" /> {profile.experienceYears} Years Experience</div>
                  <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-slate-500" /> {profile.education || 'CS Degree details...'}</div>
                </div>
              </div>
            </div>

            <div className="border-t lg:border-t-0 lg:border-l border-slate-800 pt-5 lg:pt-0 lg:pl-8 flex flex-wrap gap-1.5 max-w-sm">
              {profile.skills.map((skill, i) => (
                <span key={i} className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-800 text-slate-300 border border-slate-700/60">
                  {skill}
                </span>
              ))}
              {profile.skills.length === 0 && (
                <p className="text-xs text-slate-500 italic">No skills imported. Submit your resume in the Parser view to populate automatically.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 1: EXPLORE JOBS */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-500" />
              <input
                id="job-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search job title, skills, or tech stacks..."
                className="block w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map(job => {
                const applied = applications.some(app => app.jobId === job.id);
                return (
                  <div key={job.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700/80 hover:-translate-y-1 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-800 text-slate-400 border border-slate-700/50">{job.department}</span>
                        <div className="flex items-center gap-1 text-xs text-slate-400 font-semibold">
                          <MapPin className="h-3.5 w-3.5" /> {job.location}
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-white mb-2">{job.title}</h3>
                      <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 mb-4">{job.description}</p>
                      
                      <div className="flex flex-wrap gap-1 mb-6">
                        {job.requirements.slice(0, 3).map((req, i) => (
                          <span key={i} className="px-2 py-0.5 text-[10px] font-medium bg-slate-950 text-indigo-400 rounded border border-indigo-500/10">{req}</span>
                        ))}
                        {job.requirements.length > 3 && (
                          <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-950 text-slate-500 rounded border border-slate-800">+{job.requirements.length - 3} more</span>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between">
                      <div className="flex items-center text-xs font-bold text-slate-300">
                        <DollarSign className="h-4 w-4 text-slate-500" /> {job.salary}
                      </div>

                      {applied ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 py-1.5 px-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                          <CheckCircle className="h-3.5 w-3.5" /> Applied
                        </span>
                      ) : (
                        <button
                          id={`apply-job-${job.id}`}
                          onClick={() => handleApply(job.id)}
                          disabled={submittingApp !== null}
                          className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-lg text-white shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 transition-all disabled:opacity-50"
                        >
                          {submittingApp === job.id ? 'Applying...' : 'Apply with AI Match'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredJobs.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-500 italic">No job openings found matching your criteria.</div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MY APPLICATIONS */}
        {activeTab === 'applications' && (
          <div className="space-y-6">
            {applications.map(app => {
              const job = jobs.find(j => j.id === app.jobId);
              if (!job) return null;

              return (
                <div key={app.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                  {/* Summary Bar */}
                  <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-indigo-400 font-semibold">{job.department} · {job.location}</span>
                      <h2 className="text-xl font-bold text-white mt-1">{job.title}</h2>
                      <div className="flex items-center gap-2.5 mt-2.5">
                        <span className="text-xs text-slate-400">Applied on {new Date(app.appliedDate).toLocaleDateString()}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                          app.status === 'shortlisted' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' :
                          app.status === 'rejected' ? 'bg-red-500/10 text-red-400 border-red-500/25' :
                          'bg-indigo-500/10 text-indigo-400 border-indigo-500/25'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    </div>

                    {/* AI Match Score Radial */}
                    <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800 max-w-sm">
                      <div className="h-12 w-12 rounded-full border-2 border-indigo-500 flex items-center justify-center font-bold text-white shrink-0 bg-indigo-500/5">
                        {app.aiMatchScore}%
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">AI Compatibility Match</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed line-clamp-2">{app.aiMatchExplanation}</p>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Assessment Actions Room */}
                  <div className="p-6 bg-slate-900/50">
                    <h3 className="text-sm font-bold text-white mb-4">Autonomous Evaluation Rooms</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Coding Evaluation Agent Card */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Evaluation 01</span>
                            <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
                          </div>
                          <h4 className="text-sm font-bold text-white mt-1.5">Algorithmic Sandbox</h4>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">Dynamic code test room designed around job competencies. Evaluates runtime complexities.</p>
                        </div>
                        <button
                          id={`start-coding-${app.id}`}
                          onClick={() => onEnterAssessment(app.id, 'coding')}
                          className="mt-4 w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-lg text-white transition-all text-center"
                        >
                          Launch Coding Room
                        </button>
                      </div>

                      {/* Technical Interview Agent Card */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Evaluation 02</span>
                            <span className="h-2 w-2 rounded-full bg-purple-400 animate-pulse" />
                          </div>
                          <h4 className="text-sm font-bold text-white mt-1.5">Technical Interview AI</h4>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">Interactive full-stack dialogue examining languages, frameworks, indexing paradigms, and structures.</p>
                        </div>
                        <button
                          id={`start-tech-${app.id}`}
                          onClick={() => onEnterAssessment(app.id, 'technical')}
                          className="mt-4 w-full py-2 bg-purple-600 hover:bg-purple-500 text-xs font-semibold rounded-lg text-white transition-all text-center"
                        >
                          Launch Technical Room
                        </button>
                      </div>

                      {/* HR Interview Agent Card */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Evaluation 03</span>
                            <span className="h-2 w-2 rounded-full bg-pink-400 animate-pulse" />
                          </div>
                          <h4 className="text-sm font-bold text-white mt-1.5">HR & Behavioral Interview</h4>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">Gemini conversational simulation reviewing prioritization, culture matches, and communication metrics.</p>
                        </div>
                        <button
                          id={`start-hr-${app.id}`}
                          onClick={() => onEnterAssessment(app.id, 'hr')}
                          className="mt-4 w-full py-2 bg-pink-600 hover:bg-pink-500 text-xs font-semibold rounded-lg text-white transition-all text-center"
                        >
                          Launch HR Room
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {applications.length === 0 && (
              <div className="py-12 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-500 italic">
                You have not submitted any applications yet. Explore positions to submit profiles.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: RESUME PARSING */}
        {activeTab === 'resume' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-2">Autonomous Resume Parser & Gap Analyser</h3>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                Paste the plain text of your resume below. Our Gemini parsing agents will automatically scan it, extract your structural data (Skills, Projects, Education, Experience), update your platform profile record, and map qualifications against job profiles.
              </p>

              {error && (
                <div className="mb-4 p-3 bg-red-950/50 border border-red-800/80 text-red-300 text-xs rounded-lg font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleResumeSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Select Target Job (Optional)</label>
                  <select
                    id="resume-target-job"
                    value={selectedJobForParsing}
                    onChange={(e) => setSelectedJobForParsing(e.target.value)}
                    className="block w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  >
                    <option value="">General Evaluation (No target job)</option>
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.title} · {j.department}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Resume Plain Text (Markdown or String format)</label>
                  <textarea
                    id="resume-textbox"
                    rows={12}
                    required
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="ALEX RIVERA&#10;Email: alex@gmail.com | Phone: (555) 321-7654&#10;Skills: React, Node, Express, AWS, SQL&#10;Experience: Senior Developer at TechCorp (3 years)..."
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-xs font-mono leading-relaxed"
                  />
                </div>

                <button
                  id="resume-submit"
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold rounded-lg text-white transition-all disabled:opacity-50"
                >
                  {uploading ? 'Processing Resume with Gemini...' : 'Analyze & Sync Profile'}
                </button>
              </form>
            </div>

            {/* AI Screening Agent Output Showcase */}
            {uploadSuccess && (
              <div id="resume-analysis-result" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <Star className="h-6 w-6 text-indigo-400" />
                  <h3 className="text-lg font-bold text-white">AI Screening Diagnostics (Gemini Screen Agent)</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Compatibility Index</span>
                    <h2 className="text-4xl font-extrabold text-indigo-400 mt-2">{uploadSuccess.score}/100</h2>
                  </div>
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Experience Map</span>
                    <h2 className="text-2xl font-bold text-white mt-4">{uploadSuccess.experienceYears} Years</h2>
                  </div>
                  <div className="col-span-1 md:col-span-2 bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-semibold text-indigo-400">Education Alignment</span>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{uploadSuccess.educationMatch}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Strengths */}
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Key Strengths</h4>
                    <ul className="space-y-2 text-xs text-slate-400 list-disc list-inside">
                      {uploadSuccess.strengths.map((str: string, i: number) => <li key={i}>{str}</li>)}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2 text-rose-400"><HelpCircle className="h-4 w-4" /> Potential Gaps</h4>
                    <ul className="space-y-2 text-xs text-slate-400 list-disc list-inside">
                      {uploadSuccess.weaknesses.map((w: string, i: number) => <li key={i}>{w}</li>)}
                    </ul>
                  </div>

                  {/* Skill Delta */}
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2 text-amber-400"><Code className="h-4 w-4" /> Recommended Skill Gaps</h4>
                    <div className="flex flex-wrap gap-1">
                      {uploadSuccess.missingSkills.map((sk: string, i: number) => (
                        <span key={i} className="px-2 py-0.5 text-[10px] font-medium bg-red-950/20 text-rose-300 border border-red-900/50 rounded">{sk}</span>
                      ))}
                      {uploadSuccess.missingSkills.length === 0 && (
                        <span className="text-xs text-slate-500 italic">No structural gaps identified. Excellent alignment.</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-950/30 border border-indigo-900/60 p-5 rounded-xl">
                  <h4 className="text-sm font-bold text-indigo-300 mb-2">Overall Recommendation Summary</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{uploadSuccess.recommendation}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
