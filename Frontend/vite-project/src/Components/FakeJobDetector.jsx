import React, { useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:3000/api';

function FakeJobDetector() {
  const [form, setForm] = useState({
    jobTitle: '', companyName: '', salary: '', contactInfo: '', jobUrl: '', jobText: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const inp = "w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all font-medium text-slate-700 placeholder-slate-300 text-sm";

  const analyze = async () => {
    if (!form.jobText.trim()) { setError('Please paste the job description.'); return; }
    setError(''); setLoading(true); setResult(null);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API}/ai/detect-fake-job`, form,
        { headers: { Authorization: `Bearer ${token}` } });
      setResult(res.data);
    } catch (err) {
      setError('Analysis failed. Please try again.');
    } finally { setLoading(false); }
  };

  const getVerdictColor = (verdict) => {
    if (verdict === 'REAL') return 'emerald';
    if (verdict === 'SUSPICIOUS') return 'amber';
    return 'red';
  };

  const getVerdictEmoji = (verdict) => {
    if (verdict === 'REAL') return '✅';
    if (verdict === 'SUSPICIOUS') return '⚠️';
    return '🚫';
  };

  const signalLabels = {
    linguisticManipulation: 'Linguistic Manipulation',
    salaryAnomaly: 'Salary Anomaly',
    requirementParadox: 'Requirement Paradox',
    feeRequest: 'Fee Request',
    urlLegitimacy: 'URL Legitimacy',
    descriptionQuality: 'Description Quality',
    contactChannel: 'Contact Channel',
    companyTrust: 'Company Trust',
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 md:px-14 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-2xl">🛡️</div>
            <div>
              <p className="text-red-600 font-black text-[10px] uppercase tracking-[0.3em]">AI-Powered Detection</p>
              <h1 className="text-3xl font-black text-slate-900">Fake Job Detector</h1>
            </div>
          </div>
          <p className="text-slate-500 font-medium mt-1 ml-16">Paste any job posting to instantly detect if it's real, suspicious, or fraudulent using 8-signal NLP analysis.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 md:px-14 mt-8">
        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Signals Analyzed', value: '8', color: 'blue' },
            { label: 'Fraud Rate in India', value: '15-20%', color: 'red' },
            { label: 'AI Accuracy', value: 'High', color: 'emerald' },
          ].map((s, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 text-center">
              <p className={`text-2xl font-black text-${s.color}-600`}>{s.value}</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white border border-slate-100 rounded-3xl p-8">
            <h2 className="text-lg font-black text-slate-800 mb-6">Job Details</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Job Title</label>
                  <input className={inp} placeholder="Software Engineer" value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })} />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Company Name</label>
                  <input className={inp} placeholder="Company Ltd." value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Salary Offered</label>
                  <input className={inp} placeholder="₹50,000/month" value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Contact Info</label>
                  <input className={inp} placeholder="Email / WhatsApp" value={form.contactInfo} onChange={e => setForm({ ...form, contactInfo: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Job URL / Source</label>
                <input className={inp} placeholder="https://..." value={form.jobUrl} onChange={e => setForm({ ...form, jobUrl: e.target.value })} />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Full Job Description *</label>
                <textarea className={`${inp} h-48 resize-none`}
                  placeholder="Paste the complete job description here including responsibilities, requirements, benefits, and any other details..."
                  value={form.jobText} onChange={e => setForm({ ...form, jobText: e.target.value })} />
              </div>
              {error && <p className="text-red-500 text-sm font-bold bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}
              <button onClick={analyze} disabled={loading || !form.jobText.trim()}
                className="w-full bg-gradient-to-r from-red-500 to-rose-600 text-white p-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-40 shadow-lg shadow-red-200">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing with AI...
                  </span>
                ) : '🔍 Analyze This Job Posting'}
              </button>
            </div>
          </div>

          {/* Results */}
          <div>
            {!result && !loading && (
              <div className="bg-white border border-dashed border-slate-200 rounded-3xl p-8 h-full flex flex-col items-center justify-center text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-lg font-black text-slate-700 mb-2">Awaiting Analysis</h3>
                <p className="text-slate-400 text-sm">Fill in the job details and paste the description, then click Analyze.</p>
                <div className="mt-8 space-y-3 w-full text-left">
                  {Object.values(signalLabels).map((label, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs text-slate-400 font-bold">
                      <div className="w-4 h-4 bg-slate-100 rounded-full" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Verdict card */}
                {(() => {
                  const c = getVerdictColor(result.verdict);
                  return (
                    <div className={`bg-${c}-50 border border-${c}-200 rounded-3xl p-6`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-4xl">{getVerdictEmoji(result.verdict)}</span>
                          <div>
                            <p className={`text-2xl font-black text-${c}-700`}>{result.verdict}</p>
                            <p className={`text-xs font-bold text-${c}-500`}>Confidence: {result.confidence}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-4xl font-black text-${c}-700`}>{result.fraudScore}</p>
                          <p className={`text-[10px] font-black text-${c}-500 uppercase tracking-widest`}>Fraud Score</p>
                        </div>
                      </div>
                      {/* Score bar */}
                      <div className="h-3 bg-white/60 rounded-full overflow-hidden mb-4">
                        <div className={`h-full rounded-full bg-${c}-500 transition-all duration-1000`} style={{ width: `${result.fraudScore}%` }} />
                      </div>
                      <p className={`text-sm font-medium text-${c}-800 leading-relaxed`}>{result.summary}</p>
                    </div>
                  );
                })()}

                {/* 8 Signals */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6">
                  <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest mb-4">8-Signal Analysis</h3>
                  <div className="space-y-3">
                    {result.signals && Object.entries(result.signals).map(([key, signal]) => (
                      <div key={key} className={`flex items-start gap-3 p-3 rounded-2xl transition-all ${signal.flag ? 'bg-red-50 border border-red-100' : 'bg-slate-50 border border-slate-100'}`}>
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${signal.flag ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
                          {signal.flag ? '!' : '✓'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className={`text-xs font-black ${signal.flag ? 'text-red-700' : 'text-slate-700'}`}>{signalLabels[key] || key}</p>
                            <div className="flex items-center gap-1 shrink-0">
                              {Array.from({ length: 10 }).map((_, j) => (
                                <div key={j} className={`w-1.5 h-2 rounded-sm ${j < (signal.score || 0) ? (signal.flag ? 'bg-red-400' : 'bg-emerald-400') : 'bg-slate-100'}`} />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{signal.finding}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Red/Green flags */}
                <div className="grid grid-cols-2 gap-3">
                  {result.redFlags?.length > 0 && (
                    <div className="bg-red-50 border border-red-100 rounded-3xl p-5">
                      <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-3">🚩 Red Flags</p>
                      <ul className="space-y-2">
                        {result.redFlags.map((f, i) => <li key={i} className="text-xs text-red-700 font-medium flex gap-2"><span>•</span>{f}</li>)}
                      </ul>
                    </div>
                  )}
                  {result.greenFlags?.length > 0 && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-5">
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3">✅ Green Flags</p>
                      <ul className="space-y-2">
                        {result.greenFlags.map((f, i) => <li key={i} className="text-xs text-emerald-700 font-medium flex gap-2"><span>•</span>{f}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Advice & verification */}
                <div className="bg-blue-50 border border-blue-100 rounded-3xl p-6">
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">💡 Advice</p>
                  <p className="text-sm text-blue-900 font-medium mb-4">{result.advice}</p>
                  {result.verificationSteps?.length > 0 && (
                    <>
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">🔎 Verification Steps</p>
                      <ol className="space-y-2">
                        {result.verificationSteps.map((s, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-blue-800 font-medium">
                            <span className="w-5 h-5 bg-blue-200 rounded-full flex items-center justify-center font-black text-[10px] shrink-0">{i + 1}</span>
                            {s}
                          </li>
                        ))}
                      </ol>
                    </>
                  )}
                </div>

                <button onClick={() => { setResult(null); setForm({ jobTitle: '', companyName: '', salary: '', contactInfo: '', jobUrl: '', jobText: '' }); }}
                  className="w-full py-3 rounded-2xl border border-slate-200 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition">
                  Analyze Another Job →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FakeJobDetector;
