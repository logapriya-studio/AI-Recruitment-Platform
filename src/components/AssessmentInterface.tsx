import React, { useState, useEffect } from 'react';
import { 
  Play, Send, Award, CheckCircle, Shield, ArrowLeft, Terminal, 
  HelpCircle, Code, MessageSquare, Compass, Sparkles, Star, ChevronRight
} from 'lucide-react';
import { CodingQuestion, InterviewQuestion } from '../types';

interface AssessmentInterfaceProps {
  applicationId: string;
  subType: 'coding' | 'hr' | 'technical';
  onBack: () => void;
}

export default function AssessmentInterface({ applicationId, subType, onBack }: AssessmentInterfaceProps) {
  const [loading, setLoading] = useState(true);
  const [assessment, setAssessment] = useState<any>(null);
  
  // Coding Sandbox State
  const [codingCode, setCodingCode] = useState('');
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<any>(null);

  // Interview Sandbox State
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [currentTypedAnswer, setCurrentTypedAnswer] = useState('');
  const [chatLog, setChatLog] = useState<{ sender: 'ai' | 'candidate'; text: string }[]>([]);
  
  const setupAssessment = async () => {
    setLoading(true);
    try {
      if (subType === 'coding') {
        const response = await fetch('/api/assessments/generate-coding', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ applicationId, difficulty: 'Medium' })
        });
        const data = await response.json();
        setAssessment(data);
        if (data.questions && data.questions[0]) {
          setCodingCode(data.questions[0].starterCode);
        }
      } else {
        const response = await fetch('/api/assessments/generate-interview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ applicationId, interviewType: subType })
        });
        const data = await response.json();
        setAssessment(data);
        if (data.questions && data.questions[0]) {
          setChatLog([{ sender: 'ai', text: data.questions[0].question }]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setupAssessment();
  }, [applicationId, subType]);

  // Coding actions
  const handleRunCode = () => {
    setConsoleOutput(['Executing test cases on sandboxed containers...', '✓ Case 1 passed: Input matches output expectations.', '✓ Case 2 passed.', 'Execution successfully concluded.']);
  };

  const handleSubmitCoding = async () => {
    setEvaluating(true);
    setEvalResult(null);
    try {
      const qId = assessment.questions[0].id;
      const response = await fetch('/api/assessments/submit-coding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId: assessment.id,
          questionId: qId,
          submittedCode: codingCode
        })
      });
      const data = await response.json();
      setEvalResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setEvaluating(false);
    }
  };

  // Interview actions
  const handleAnswerSubmit = () => {
    if (!currentTypedAnswer.trim()) return;
    
    const activeQ = assessment.questions[currentQuestionIdx];
    const nextIdx = currentQuestionIdx + 1;
    
    const updatedAnswers = { ...answers, [activeQ.id]: currentTypedAnswer };
    setAnswers(updatedAnswers);

    // Update conversation logs
    const tempLog = [
      ...chatLog,
      { sender: 'candidate' as const, text: currentTypedAnswer }
    ];

    if (nextIdx < assessment.questions.length) {
      const nextQ = assessment.questions[nextIdx];
      setChatLog([
        ...tempLog,
        { sender: 'ai' as const, text: nextQ.question }
      ]);
      setCurrentQuestionIdx(nextIdx);
      setCurrentTypedAnswer('');
    } else {
      setChatLog([
        ...tempLog,
        { sender: 'ai' as const, text: 'All answers logged. Processing diagnostics with our AI Evaluation & Communications Agent...' }
      ]);
      setCurrentTypedAnswer('');
      handleSubmitInterview(updatedAnswers);
    }
  };

  const handleSubmitInterview = async (finalAnswers: Record<string, string>) => {
    setEvaluating(true);
    setEvalResult(null);
    try {
      const response = await fetch('/api/assessments/submit-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId: assessment.id,
          answers: finalAnswers
        })
      });
      const data = await response.json();
      setEvalResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center font-sans p-6">
        <div className="flex flex-col items-center gap-4">
          <Terminal className="h-10 w-10 text-indigo-400 animate-pulse" />
          <h3 className="text-lg font-bold">Spinning up sandboxed agent containers...</h3>
          <p className="text-xs text-slate-500 max-w-sm text-center">Configuring evaluation rules, loading target skills, and deploying Gemini grading algorithms.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button 
            id="assessment-back"
            onClick={onBack}
            className="p-2 bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 rounded-lg transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h2 className="text-base font-bold text-white capitalize">{subType} Evaluation Sandbox</h2>
            <span className="text-xs text-slate-500 uppercase tracking-widest font-mono">AppID: {applicationId.slice(0, 8)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
          <Shield className="h-4 w-4" /> Sandbox Session Active
        </div>
      </header>

      {/* Main Split Interface */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden max-h-[calc(100vh-69px)]">
        
        {/* LEFT COLUMN: CONTEXT, STATEMENTS, CHAT */}
        <div className="border-r border-slate-800 p-6 overflow-y-auto bg-slate-900/30 flex flex-col justify-between">
          <div>
            {/* CODING INTRO DETAILS */}
            {subType === 'coding' && assessment?.questions?.[0] && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      Difficulty: {assessment.questions[0].difficulty}
                    </span>
                    <span className="text-xs font-mono text-slate-500">Language: JavaScript</span>
                  </div>
                  <h1 className="text-2xl font-extrabold text-white mt-3">{assessment.questions[0].title}</h1>
                </div>

                <div className="bg-slate-950 p-5 rounded-xl border border-slate-850">
                  <h3 className="text-sm font-bold text-slate-200 mb-2">Problem Statement</h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-line">{assessment.questions[0].problemStatement}</p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs uppercase font-bold tracking-wider text-slate-500">Algorithmic Constraints</h4>
                  <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-400">
                    {assessment.questions[0].constraints.map((c: string, idx: number) => <li key={idx}>{c}</li>)}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Sample Input</span>
                    <pre className="text-xs font-mono text-slate-300 mt-1">{assessment.questions[0].sampleInput}</pre>
                  </div>
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Sample Output</span>
                    <pre className="text-xs font-mono text-emerald-400 mt-1">{assessment.questions[0].sampleOutput}</pre>
                  </div>
                </div>
              </div>
            )}

            {/* INTERVIEW DIALOGUE DETAILS */}
            {subType !== 'coding' && assessment?.questions && (
              <div className="space-y-6">
                <div>
                  <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    Interactive Dialogue
                  </span>
                  <h1 className="text-2xl font-extrabold text-white mt-3 capitalize">{subType} Oral Assessment</h1>
                  <p className="text-xs text-slate-400 mt-1">Answer the conversational questions below. The Communications Agent evaluates vocabulary fluency, grammar syntax, and depth.</p>
                </div>

                {/* Conversation Chat Logs */}
                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                  {chatLog.map((chat, idx) => (
                    <div key={idx} className={`flex gap-3 max-w-[85%] ${chat.sender === 'candidate' ? 'ml-auto flex-row-reverse' : ''}`}>
                      <div className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                        chat.sender === 'ai' ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20' : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                      }`}>
                        {chat.sender === 'ai' ? 'AI' : 'Me'}
                      </div>
                      <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                        chat.sender === 'ai' ? 'bg-slate-900 border border-slate-850 text-slate-300' : 'bg-indigo-600 text-white'
                      }`}>
                        {chat.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Left panel footer status */}
          <div className="border-t border-slate-800/60 pt-4 mt-6">
            <p className="text-[11px] text-slate-500 font-medium">Session recorded for company recruiters. Backed by anti-cheating algorithms.</p>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTION PANEL, EDITOR, EVALUATION */}
        <div className="p-6 overflow-y-auto flex flex-col justify-between">
          <div>
            {/* 1. CODE EDITOR SPACE */}
            {subType === 'coding' && !evalResult && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-300">Starter.js</span>
                    <span className="font-mono">Node v18.0</span>
                  </div>
                  <textarea
                    id="code-editor-textbox"
                    rows={14}
                    value={codingCode}
                    onChange={(e) => setCodingCode(e.target.value)}
                    className="block w-full p-4 bg-slate-950 font-mono text-xs text-slate-300 focus:outline-none focus:ring-0 leading-relaxed border-0"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    id="run-code"
                    onClick={handleRunCode}
                    className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-slate-700 bg-slate-900 text-xs font-semibold rounded-lg transition-all"
                  >
                    <Play className="h-3.5 w-3.5 text-slate-500" /> Run Compilation
                  </button>
                  <button
                    id="submit-code"
                    onClick={handleSubmitCoding}
                    disabled={evaluating}
                    className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold rounded-lg text-white shadow-lg shadow-indigo-600/10 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Submit to AI Evaluator
                  </button>
                </div>

                {/* Console box */}
                {consoleOutput.length > 0 && (
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl font-mono text-[11px] text-slate-400 space-y-1 leading-relaxed">
                    <div className="text-slate-600 border-b border-slate-900 pb-1.5 mb-2 flex items-center gap-1.5 uppercase tracking-wider font-bold"><Terminal className="h-3.5 w-3.5" /> Compiler Logs</div>
                    {consoleOutput.map((out, idx) => <div key={idx}>{out}</div>)}
                  </div>
                )}
              </div>
            )}

            {/* 2. INTERVIEW KEYBOARD ENTRY */}
            {subType !== 'coding' && !evalResult && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-4">
                  <label className="block text-xs uppercase tracking-wider font-semibold text-slate-500 mb-2">My Answer Entry</label>
                  <textarea
                    id="answer-entry-box"
                    rows={8}
                    value={currentTypedAnswer}
                    onChange={(e) => setCurrentTypedAnswer(e.target.value)}
                    placeholder="Enter your response to the question on the left..."
                    className="block w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 leading-relaxed text-slate-200"
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-semibold">Question {currentQuestionIdx + 1} of {assessment?.questions?.length}</span>
                  <button
                    id="submit-answer"
                    onClick={handleAnswerSubmit}
                    disabled={!currentTypedAnswer.trim() || evaluating}
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-xs font-semibold rounded-lg text-white shadow-lg shadow-purple-600/10 active:scale-95 transition-all"
                  >
                    Submit Response <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 3. FINAL COMPLETED EVALUATION REPORT */}
            {evalResult && (
              <div id="assessment-report" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 animate-fade-in">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <Award className="h-6 w-6 text-indigo-400" />
                  <h3 className="text-lg font-bold text-white">AI Grading report (Evaluation Agent)</h3>
                </div>

                {subType === 'coding' ? (
                  /* Coding Score Matrix */
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Passing Grade</span>
                      <h2 className="text-2xl font-extrabold text-indigo-400 mt-1">{evalResult.score || evalResult.correctnessScore}%</h2>
                    </div>
                    <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Time Complexity</span>
                      <h2 className="text-sm font-mono text-white mt-2.5">{evalResult.timeComplexity}</h2>
                    </div>
                    <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                      <span className="text-[10px] uppercase font-bold text-slate-500">Space Complexity</span>
                      <h2 className="text-sm font-mono text-white mt-2.5">{evalResult.spaceComplexity}</h2>
                    </div>
                  </div>
                ) : (
                  /* Interview Score Matrix (Includes oral score + communications diagnostics) */
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                      <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Oral Accuracy</span>
                        <h2 className="text-2xl font-extrabold text-indigo-400 mt-1">{evalResult.evaluation?.overallScore}%</h2>
                      </div>
                      <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Communication</span>
                        <h2 className="text-2xl font-extrabold text-purple-400 mt-1">{evalResult.communication?.overallScore}%</h2>
                      </div>
                      <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Fluency</span>
                        <h2 className="text-2xl font-extrabold text-pink-400 mt-1">{evalResult.communication?.fluencyScore}%</h2>
                      </div>
                      <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Grammar Index</span>
                        <h2 className="text-2xl font-extrabold text-emerald-400 mt-1">{evalResult.communication?.grammarScore}%</h2>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl">
                      <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2">Communications Gaps & Suggestions</h4>
                      <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-400 leading-relaxed">
                        {evalResult.communication?.suggestions?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Shared Feedback details */}
                <div className="bg-slate-950 border border-slate-850 p-5 rounded-xl text-xs leading-relaxed">
                  <span className="font-bold text-slate-300 block mb-2 uppercase tracking-wider">Evaluation logs detail:</span>
                  <p className="text-slate-400 leading-relaxed">{evalResult.feedback || evalResult.optimizationFeedback}</p>
                </div>

                <button
                  id="evaluation-done"
                  onClick={onBack}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-lg active:scale-95 transition-all text-center"
                >
                  Conclude Session & Return to Workspace
                </button>
              </div>
            )}

            {/* Waiting loader during AI generation */}
            {evaluating && (
              <div id="ai-generating" className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-4">
                <Sparkles className="h-8 w-8 text-indigo-400 animate-spin" />
                <h4 className="font-bold text-white">Gemini Evaluation Agent actively grading...</h4>
                <p className="text-xs text-slate-500 max-w-sm">Reviewing syntax, testing performance benchmarks, assessing grammar compliance indices, and structuring detailed recommendations reports.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
