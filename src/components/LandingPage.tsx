import React from 'react';
import { Brain, UploadCloud, Users, Sparkles, Terminal, Shield, ArrowRight, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div id="landing-page" className="min-h-screen bg-slate-900 text-white selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-indigo-400" />
            <span className="font-sans text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">TalentAI Pro</span>
          </div>
          <button 
            id="nav-get-started"
            onClick={onGetStarted}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
          >
            Launch Platform <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 text-indigo-300 text-xs font-semibold tracking-wide border border-slate-700/50 mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Next-Generation AI Recruitment Protocol
          </div>
          <h1 className="font-sans text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            The Autonomous Hiring Engine <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">For Fast-Growing SaaS Teams</span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-400 text-base md:text-lg mb-10 leading-relaxed">
            Unify your full recruiting lifecycle inside a single Gemini-powered platform. Parse resume matrices, evaluate live production coding challenges, conduct behavioral assessments, and generate smart recruiter shortlists automatically.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              id="hero-get-started"
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-xl shadow-indigo-500/25 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              Start Free Demo Now <ArrowRight className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Pre-seeded with Recruiter, Candidate & Admin presets
            </div>
          </div>
        </div>

        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl" />
      </section>

      {/* 3 Columns: Roles */}
      <section className="py-16 border-t border-slate-800 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-white mb-3">Modular Solutions Built Around Key User Roles</h2>
            <p className="text-slate-400">Experience granular, purpose-driven control panels designed for modern workflows</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Candidate Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700/80 transition-all flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-6">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">1. The Candidate Room</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  One-click resume parsing extracting comprehensive profile nodes, standard job submissions, dynamic interactive coding sandboxes, and Gemini-driven conversational interview agents.
                </p>
              </div>
              <ul className="space-y-2.5 mb-6 text-sm text-slate-400">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Auto Resume Schema Parsing</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Dynamic Coding Sandbox Room</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Interactive AI Tech & HR Mock</li>
              </ul>
            </div>

            {/* Recruiter Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700/80 transition-all flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-6">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">2. The Recruiter Hub</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Generate structural positions, visualize applicant matching scores automatically, filter through structured resume skills, and retrieve detailed explanations of candidates.
                </p>
              </div>
              <ul className="space-y-2.5 mb-6 text-sm text-slate-400">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Advanced Candidate Scoreboards</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Deep AI Recommendations explanation</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Interactive Analytics Tracker</li>
              </ul>
            </div>

            {/* Admin Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700/80 transition-all flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400 mb-6">
                  <Shield className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">3. The Global Admin</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Maintain global oversight of system operations, manage recruiters and active candidates, monitor platform analytics, and audit security metrics.
                </p>
              </div>
              <ul className="space-y-2.5 mb-6 text-sm text-slate-400">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Global User Directories Control</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Position lifecycle logs</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-400" /> Advanced platform activity ratios</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Split Detail */}
      <section className="py-20 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-6 tracking-tight leading-tight">
              Six Autonomous AI Agents Working Together For Your Business
            </h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold font-mono">01</div>
                <div>
                  <h4 className="text-lg font-bold text-white mb-1">Resume Screening & Parsing</h4>
                  <p className="text-slate-400 text-sm">Upload resume files or copy-paste text; extracts structural skills, projects, links, and rates compatibility.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold font-mono">02</div>
                <div>
                  <h4 className="text-lg font-bold text-white mb-1">Candidate Matching</h4>
                  <p className="text-slate-400 text-sm">Calculates matching scores, checks experience and education matches, and delivers human-readable gap analysis.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold font-mono">03</div>
                <div>
                  <h4 className="text-lg font-bold text-white mb-1">Coding Evaluation</h4>
                  <p className="text-slate-400 text-sm">Generates customized algorithms, reads code structures, checks complexity metrics, and grades optimizability.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold font-mono">04</div>
                <div>
                  <h4 className="text-lg font-bold text-white mb-1">Mock Interview Evaluations (Technical & HR)</h4>
                  <p className="text-slate-400 text-sm">Generates interactive conversational interview simulations, reviewing fluency, behavioral traits, and precision.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl relative z-10 font-mono text-xs text-slate-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-red-500" />
                  <span className="h-3 w-3 rounded-full bg-yellow-500" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                </div>
                <span className="text-slate-500 text-xs">talent-ai-screening-protocol.sh</span>
              </div>
              <p className="text-indigo-400">$ init_screening --candidate "Alex Rivera" --job "j-1"</p>
              <p className="text-slate-500 mt-2">Initializing Gemini Candidate Matching Agent...</p>
              <p className="text-emerald-400 font-semibold mt-1">✓ Matching Matrix computed successfully.</p>
              <p className="text-slate-400 mt-2">Result Schema:</p>
              <pre className="bg-slate-900 p-3 rounded-lg border border-slate-800/80 mt-1 text-slate-300 max-h-56 overflow-y-auto">
{`{
  "matchingScore": 88,
  "skillMatchPercent": 92,
  "experienceMatchPercent": 85,
  "educationMatchPercent": 90,
  "overallRecommendation": "Alex possesses exceptional react, typescript, and node frameworks capabilities with 3 years of CS development. Highly aligned for our core product team."
}`}
              </pre>
            </div>
            <div className="absolute -bottom-4 -right-4 w-72 h-72 bg-indigo-600/10 rounded-full blur-2xl z-0" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-8 text-center text-sm text-slate-500">
        <div className="max-w-7xl mx-auto px-6">
          <p>© 2026 TalentAI Pro. Full-Stack AI Recruitment SaaS Platform. Protected by Gemini Protocol.</p>
        </div>
      </footer>
    </div>
  );
}
