import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3000/api';

function RoadmapView() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('roadmap');
  const [updatingMonth, setUpdatingMonth] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/login'); return; }
        const res = await axios.get(`${API}/user/me`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.data.roadmap?.roadmapData?.length > 0) {
          setRoadmap({
            targetDomain: res.data.roadmap.targetDomain,
            missingSkills: res.data.roadmap.missingSkills || [],
            missingSkillsDetailed: res.data.roadmap.missingSkillsDetailed || [],
            roadmap: res.data.roadmap.roadmapData,
            interviewPrep: res.data.roadmap.interviewPrep || {},
            careerInsights: res.data.roadmap.careerInsights || {},
            overallReadinessScore: res.data.roadmap.overallReadinessScore || 0
          });
        } else navigate('/questions');
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [navigate]);

  const toggleMonth = async (index, current) => {
    setUpdatingMonth(index);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API}/ai/complete-month`,
        { monthIndex: index, isCompleted: !current },
        { headers: { Authorization: `Bearer ${token}` } });
      setRoadmap(prev => ({
        ...prev,
        roadmap: res.data.roadmapData
      }));
    } catch (err) { console.error(err); }
    finally { setUpdatingMonth(null); }
  };

  if (loading || !roadmap) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="mt-4 text-slate-400 font-black text-xs uppercase tracking-widest">Loading Roadmap</p>
      </div>
    </div>
  );

  const completed = roadmap.roadmap.filter(m => m.isCompleted).length;
  const total = roadmap.roadmap.length;
  const progress = Math.round((completed / total) * 100);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 md:px-14 py-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em] mb-1">Active Career Path</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">{roadmap.targetDomain}</h1>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-3xl font-black text-blue-600">{progress}%</p>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Complete</p>
              </div>
              <div className="w-24 h-24 relative">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.91" fill="none" stroke="#F1F5F9" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.91" fill="none" stroke="url(#grad)" strokeWidth="3"
                    strokeDasharray={`${progress} ${100 - progress}`} strokeLinecap="round" />
                  <defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3B82F6" /><stop offset="100%" stopColor="#6366F1" />
                  </linearGradient></defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-black text-slate-600">{completed}/{total}</span>
                </div>
              </div>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
          {/* Tabs */}
          <div className="flex gap-1 mt-6 bg-slate-50 p-1 rounded-2xl w-fit">
            {[
              { id: 'roadmap', label: '🗺️ Roadmap' },
              { id: 'skills', label: '⚡ Skill Gaps' },
              { id: 'interview', label: '🎯 Interview Prep' },
              { id: 'insights', label: '📊 Career Insights' },
            ].map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${activeTab === t.id ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 md:px-14 mt-10">

        {/* ── ROADMAP TAB ─────────────────────────────────────────────── */}
        {activeTab === 'roadmap' && (
          <div className="relative">
            <div className="absolute left-[15px] top-8 bottom-8 w-0.5 bg-slate-100 hidden md:block" />
            <div className="space-y-6">
              {roadmap.roadmap.map((step, i) => (
                <div key={i} className="relative md:pl-14 group">
                  {/* Timeline dot */}
                  <div className={`absolute left-0 top-6 w-8 h-8 rounded-full border-4 border-white shadow-md z-10 hidden md:flex items-center justify-center transition-all duration-500 ${step.isCompleted ? 'bg-emerald-500' : 'bg-blue-600 group-hover:scale-110'}`}>
                    {step.isCompleted
                      ? <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                      : <span className="text-white font-black text-xs">{step.month}</span>}
                  </div>

                  <div className={`bg-white rounded-[2rem] border p-6 md:p-8 transition-all duration-500 ${step.isCompleted ? 'border-emerald-100 bg-emerald-50/20 opacity-75' : 'border-slate-100 hover:border-blue-200 hover:shadow-lg'}`}>
                    <div className="flex justify-between items-start flex-wrap gap-4 mb-5">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${step.isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-600 text-white'}`}>Month {step.month}</span>
                          {step.theme && <span className="text-slate-400 text-xs font-bold">{step.theme}</span>}
                        </div>
                        <h4 className={`text-xl font-black ${step.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{step.goal}</h4>
                      </div>
                      <button onClick={() => toggleMonth(i, step.isCompleted)} disabled={updatingMonth === i}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all border ${step.isCompleted ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'}`}>
                        {updatingMonth === i ? '...' : step.isCompleted ? '✓ Completed' : 'Mark Done'}
                      </button>
                    </div>

                    <p className="text-slate-500 text-sm leading-relaxed mb-6">{step.action}</p>

                    {/* Weekly tasks */}
                    {step.weeklyTasks?.length > 0 && (
                      <div className="mb-6">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Weekly Breakdown</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {step.weeklyTasks.map((task, j) => (
                            <div key={j} className="flex items-start gap-2 text-xs text-slate-600 font-medium bg-slate-50 p-3 rounded-xl border border-slate-100">
                              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">{j + 1}</span>
                              {task}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Resources */}
                    {step.resources?.length > 0 && (
                      <div className="mb-5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Resources</p>
                        <div className="flex flex-wrap gap-2">
                          {step.resources.map((r, j) => (
                            <a key={j} href={r.url} target="_blank" rel="noreferrer"
                              className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all group/r">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${r.type === 'Free' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{r.type || 'Free'}</span>
                              {r.name}
                              <svg className="w-3 h-3 opacity-0 group-hover/r:opacity-100 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Milestone */}
                    {step.milestone && (
                      <div className="pt-5 border-t border-slate-50 flex items-center gap-2 text-xs font-bold text-slate-500">
                        <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-sm">🎯</span>
                        <span><strong className="text-slate-700">Milestone:</strong> {step.milestone}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SKILL GAPS TAB ───────────────────────────────────────────── */}
        {activeTab === 'skills' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white border border-slate-100 p-6 rounded-3xl text-center">
                <p className="text-5xl font-black text-blue-600">{roadmap.overallReadinessScore || 30}%</p>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-2">Readiness Score</p>
              </div>
              <div className="bg-white border border-slate-100 p-6 rounded-3xl text-center">
                <p className="text-5xl font-black text-red-500">{(roadmap.missingSkillsDetailed || roadmap.missingSkills || []).length}</p>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-2">Skills to Acquire</p>
              </div>
              <div className="bg-white border border-slate-100 p-6 rounded-3xl text-center">
                <p className="text-5xl font-black text-emerald-500">{completed}</p>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-2">Months Completed</p>
              </div>
            </div>
            <div className="space-y-4">
              {(roadmap.missingSkillsDetailed?.length > 0 ? roadmap.missingSkillsDetailed : roadmap.missingSkills?.map(s => ({ skill: s, priority: 'Important', timeToLearn: '2-3 weeks', why: 'Core requirement' }))).map((s, i) => (
                <div key={i} className="bg-white border border-slate-100 p-6 rounded-3xl flex items-start gap-4 hover:border-red-200 transition-all group">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-black shrink-0 ${s.priority === 'Critical' ? 'bg-red-100 text-red-600' : s.priority === 'Important' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h4 className="font-black text-slate-800 group-hover:text-red-600 transition-colors">{s.skill || s}</h4>
                      <div className="flex gap-2">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${s.priority === 'Critical' ? 'bg-red-50 text-red-600 border border-red-100' : s.priority === 'Important' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>{s.priority || 'Important'}</span>
                        {s.timeToLearn && <span className="px-2 py-1 rounded-lg text-[10px] font-black bg-slate-50 text-slate-500 border border-slate-100">⏱ {s.timeToLearn}</span>}
                      </div>
                    </div>
                    {s.why && <p className="text-sm text-slate-500 mt-1">{s.why}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── INTERVIEW PREP TAB ──────────────────────────────────────── */}
        {activeTab === 'interview' && <InterviewPrepTab domain={roadmap.targetDomain} prep={roadmap.interviewPrep} />}

        {/* ── CAREER INSIGHTS TAB ─────────────────────────────────────── */}
        {activeTab === 'insights' && roadmap.careerInsights && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-100 p-8 rounded-3xl">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">💰 Average Salary</p>
              <p className="text-4xl font-black text-emerald-600">{roadmap.careerInsights.averageSalary || '8-20 LPA'}</p>
              <p className="text-sm text-slate-500 mt-2">Expected package for {roadmap.targetDomain} in India</p>
            </div>
            <div className="bg-white border border-slate-100 p-8 rounded-3xl">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">📈 Job Growth</p>
              <p className="text-4xl font-black text-blue-600">{roadmap.careerInsights.jobGrowth || '20%+'}</p>
              <p className="text-sm text-slate-500 mt-2">Projected industry growth over next 5 years</p>
            </div>
            <div className="bg-white border border-slate-100 p-8 rounded-3xl">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">🏢 Top Hiring Companies</p>
              <div className="space-y-2 mt-2">
                {(roadmap.careerInsights.topHiringCompanies || []).map((c, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center">{i + 1}</div>
                    <span className="font-bold text-slate-700">{c}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white border border-slate-100 p-8 rounded-3xl">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">🛠️ Key Technologies</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {(roadmap.careerInsights.keyTechnologies || []).map((t, i) => (
                  <span key={i} className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold border border-indigo-100">{t}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InterviewPrepTab({ domain, prep }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState('mixed');
  const [expandedQ, setExpandedQ] = useState(null);

  const generateQuestions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:3000/api/ai/interview-questions',
        { domain, difficulty },
        { headers: { Authorization: `Bearer ${token}` } });
      setQuestions(res.data);
    } catch { alert("Failed to generate questions"); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="bg-white border border-slate-100 rounded-3xl p-8 mb-6">
        <h3 className="text-xl font-black text-slate-800 mb-1">AI Interview Question Generator</h3>
        <p className="text-slate-400 text-sm mb-6">Generate real interview questions asked at top companies for {domain}</p>
        <div className="flex gap-3 flex-wrap mb-6">
          {['Easy', 'Medium', 'Hard', 'mixed'].map(d => (
            <button key={d} onClick={() => setDifficulty(d)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${difficulty === d ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'}`}>
              {d === 'mixed' ? 'Mixed' : d}
            </button>
          ))}
        </div>
        <button onClick={generateQuestions} disabled={loading}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition disabled:opacity-50">
          {loading ? 'Generating...' : '🎯 Generate 10 Questions'}
        </button>
      </div>

      {prep?.practiceLinks?.length > 0 && (
        <div className="bg-white border border-slate-100 rounded-3xl p-8 mb-6">
          <h3 className="text-sm font-black text-slate-600 uppercase tracking-widest mb-4">Practice Platforms</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {prep.practiceLinks.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer"
                className="p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:border-blue-300 hover:bg-blue-50 transition-all group text-center">
                <p className="font-black text-slate-700 group-hover:text-blue-700 text-sm">{l.name}</p>
                <p className="text-[10px] text-slate-400 mt-1">{l.focus}</p>
              </a>
            ))}
          </div>
        </div>
      )}

      {questions.length > 0 && (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-3xl overflow-hidden hover:border-blue-200 transition-all">
              <button onClick={() => setExpandedQ(expandedQ === i ? null : i)}
                className="w-full p-6 text-left flex justify-between items-start gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-black text-sm flex items-center justify-center shrink-0">{i + 1}</div>
                  <div>
                    <div className="flex gap-2 mb-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${q.difficulty === 'Hard' ? 'bg-red-50 text-red-600' : q.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>{q.difficulty}</span>
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-slate-50 text-slate-600">{q.category}</span>
                      {q.askedBy?.slice(0, 2).map((c, j) => (
                        <span key={j} className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-indigo-50 text-indigo-600">{c}</span>
                      ))}
                    </div>
                    <p className="font-bold text-slate-800 text-sm leading-relaxed">{q.question}</p>
                  </div>
                </div>
                <span className={`text-slate-400 transition-transform ${expandedQ === i ? 'rotate-180' : ''}`}>▾</span>
              </button>
              {expandedQ === i && (
                <div className="px-6 pb-6 border-t border-slate-50 pt-4 space-y-4">
                  <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">💡 Hint</p>
                    <p className="text-sm text-amber-800 font-medium">{q.hint}</p>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">✅ Model Answer</p>
                    <p className="text-sm text-blue-900 font-medium leading-relaxed">{q.answer}</p>
                  </div>
                  {q.followUp && (
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">🔄 Follow-up</p>
                      <p className="text-sm text-slate-700 font-medium italic">"{q.followUp}"</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RoadmapView;
