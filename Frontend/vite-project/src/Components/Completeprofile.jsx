import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:3000/api';

function CompleteProfile() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    academicStatus: '', backlogs: 'No', cgpa: '', topSkills: '',
    projectDetails: '', workStyle: '', dreamCompany: '', priority: '', interests: ''
  });

  const [suggestions, setSuggestions] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState(null);
  const TOTAL_STEPS = 7;

  const inp = "w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all font-medium text-slate-700 placeholder-slate-300";
  const btn = "w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:opacity-90 hover:shadow-lg hover:shadow-blue-200 transition-all duration-300 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed";
  const btnBack = "flex-1 bg-slate-100 text-slate-500 p-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all";

  const getConsultation = async () => {
    setLoading(true); setLoadingMsg('Analyzing your profile with AI...');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API}/ai/deep-consult`, { profile },
        { headers: { Authorization: `Bearer ${token}` } });
      setSuggestions(res.data);
      setStep(7);
    } catch { alert("AI Consult Failed. Check backend."); }
    finally { setLoading(false); }
  };

  const generateRoadmap = async (domainName) => {
    setLoading(true); setLoadingMsg('Building your personalised roadmap...');
    setSelectedDomain(domainName);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/ai/generate-roadmap`,
        { domain: domainName, currentSkills: profile.topSkills, profile },
        { headers: { Authorization: `Bearer ${token}` } });
      navigate('/roadmap');
    } catch { alert("Roadmap generation failed."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-4">
      <div className="bg-white/90 backdrop-blur-xl p-8 md:p-12 rounded-[3rem] shadow-[0_32px_80px_-12px_rgba(0,0,0,0.1)] max-w-2xl w-full relative border border-white/80 overflow-hidden">

        {/* Progress bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
          <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
            style={{ width: `${((step - 1) / (TOTAL_STEPS - 1)) * 100}%` }} />
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-[3rem]">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 border-4 border-blue-100 rounded-full" />
              <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <div className="absolute inset-2 border-4 border-indigo-200 border-b-transparent rounded-full animate-spin animate-reverse" />
            </div>
            <p className="mt-6 font-black text-slate-900 text-xl">{loadingMsg}</p>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Please wait...</p>
          </div>
        )}

        {/* Step indicator */}
        <div className="flex items-center justify-between mb-8">
          <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em]">Step {step} of {TOTAL_STEPS}</span>
          <div className="flex gap-1.5">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i < step ? 'bg-blue-600 w-6' : 'bg-slate-100 w-3'}`} />
            ))}
          </div>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 mb-1">Academic Status</h2>
            <p className="text-slate-400 text-sm mb-8">Tell us where you are in your degree program</p>
            <select className={inp} value={profile.academicStatus} onChange={e => setProfile({ ...profile, academicStatus: e.target.value })}>
              <option value="">Select your year...</option>
              <option value="3rd Year">3rd Year</option>
              <option value="Final Year">Final Year</option>
              <option value="Recent Graduate">Recent Graduate (0-1 year)</option>
            </select>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">CGPA / Percentage</label>
                <input className={inp} placeholder="e.g. 7.5 or 75%" value={profile.cgpa} onChange={e => setProfile({ ...profile, cgpa: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">Active Backlogs</label>
                <select className={inp} value={profile.backlogs} onChange={e => setProfile({ ...profile, backlogs: e.target.value })}>
                  <option value="No">None</option>
                  <option value="1-2">1-2 Backlogs</option>
                  <option value="3+">3+ Backlogs</option>
                </select>
              </div>
            </div>
            <button onClick={() => setStep(2)} disabled={!profile.academicStatus} className={`${btn} mt-8`}>Continue →</button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 mb-1">Tech Stack</h2>
            <p className="text-slate-400 text-sm mb-8">List all programming languages, frameworks and tools you know</p>
            <textarea className={`${inp} h-36 resize-none`} placeholder="Python, React, Node.js, SQL, Git, Docker, AWS..." value={profile.topSkills} onChange={e => setProfile({ ...profile, topSkills: e.target.value })} />
            <div className="flex gap-3 flex-wrap mt-3">
              {['Python', 'JavaScript', 'Java', 'React', 'Node.js', 'SQL', 'Git', 'AWS', 'ML/AI', 'Flutter'].map(s => (
                <button key={s} onClick={() => setProfile({ ...profile, topSkills: profile.topSkills ? `${profile.topSkills}, ${s}` : s })}
                  className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold hover:bg-blue-100 transition">{s}</button>
              ))}
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => setStep(1)} className={btnBack}>← Back</button>
              <button onClick={() => setStep(3)} disabled={!profile.topSkills} className={`${btn} flex-[2]`}>Next →</button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 mb-1">Project History</h2>
            <p className="text-slate-400 text-sm mb-8">Describe your most impressive project (tech stack, complexity, impact)</p>
            <textarea className={`${inp} h-40 resize-none`} placeholder="E.g: Built a full-stack e-commerce app using React, Node.js and MongoDB with payment integration. Deployed on AWS with 500+ users..." value={profile.projectDetails} onChange={e => setProfile({ ...profile, projectDetails: e.target.value })} />
            <div className="flex gap-4 mt-8">
              <button onClick={() => setStep(2)} className={btnBack}>← Back</button>
              <button onClick={() => setStep(4)} className={`${btn} flex-[2]`}>Next →</button>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 mb-1">Work Style</h2>
            <p className="text-slate-400 text-sm mb-8">How do you approach technical challenges?</p>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'Architect (Systems & Logic)', icon: '🏗️', desc: 'You love designing scalable systems and thinking about architecture' },
                { id: 'Fixer (Debugging & Solving)', icon: '🔧', desc: 'You enjoy solving complex bugs and optimizing performance' },
                { id: 'Creative (Design & UI/UX)', icon: '🎨', desc: 'You focus on user experience and beautiful interfaces' },
                { id: 'Analyst (Data & Research)', icon: '📊', desc: 'You prefer working with data, patterns and insights' },
              ].map(({ id, icon, desc }) => (
                <button key={id} onClick={() => setProfile({ ...profile, workStyle: id })}
                  className={`p-4 rounded-2xl text-left border-2 transition-all duration-300 flex items-center gap-4 ${profile.workStyle === id ? 'border-blue-600 bg-blue-50 shadow-inner' : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200'}`}>
                  <span className="text-2xl">{icon}</span>
                  <div>
                    <p className={`font-black text-sm ${profile.workStyle === id ? 'text-blue-700' : 'text-slate-700'}`}>{id}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => setStep(3)} className={btnBack}>← Back</button>
              <button onClick={() => setStep(5)} disabled={!profile.workStyle} className={`${btn} flex-[2]`}>Next →</button>
            </div>
          </div>
        )}

        {/* STEP 5 */}
        {step === 5 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 mb-1">Interests & Passions</h2>
            <p className="text-slate-400 text-sm mb-8">What areas of tech excite you the most?</p>
            <div className="flex gap-2 flex-wrap mb-4">
              {['Machine Learning', 'Web Development', 'Mobile Apps', 'Cybersecurity', 'Cloud Computing', 'Data Science', 'DevOps', 'Blockchain', 'Game Development', 'IoT', 'AR/VR', 'Open Source'].map(t => (
                <button key={t} onClick={() => {
                  const current = profile.interests ? profile.interests.split(', ') : [];
                  const updated = current.includes(t) ? current.filter(i => i !== t) : [...current, t];
                  setProfile({ ...profile, interests: updated.join(', ') });
                }}
                  className={`px-3 py-2 rounded-full text-xs font-bold transition-all border ${profile.interests?.includes(t) ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>{t}</button>
              ))}
            </div>
            <input className={inp} placeholder="Other interests..." value={profile.interests} onChange={e => setProfile({ ...profile, interests: e.target.value })} />
            <div className="flex gap-4 mt-8">
              <button onClick={() => setStep(4)} className={btnBack}>← Back</button>
              <button onClick={() => setStep(6)} className={`${btn} flex-[2]`}>Next →</button>
            </div>
          </div>
        )}

        {/* STEP 6 */}
        {step === 6 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 mb-1">Your Goal</h2>
            <p className="text-slate-400 text-sm mb-8">Set your dream destination and priority</p>
            <input className={inp} placeholder="Dream company (e.g. Google, TCS, startup)" value={profile.dreamCompany} onChange={e => setProfile({ ...profile, dreamCompany: e.target.value })} />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-6 mb-3">Your Priority</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'Placement', icon: '💼', label: 'Job Placement', desc: 'Get hired ASAP at a top company' },
                { id: 'Skills', icon: '🚀', label: 'Skill Mastery', desc: 'Deep technical expertise first' },
              ].map(({ id, icon, label, desc }) => (
                <button key={id} onClick={() => setProfile({ ...profile, priority: id })}
                  className={`p-5 rounded-2xl text-left border-2 transition-all ${profile.priority === id ? 'border-blue-600 bg-blue-50' : 'border-slate-100 hover:border-slate-200'}`}>
                  <div className="text-2xl mb-2">{icon}</div>
                  <p className={`font-black text-sm ${profile.priority === id ? 'text-blue-700' : 'text-slate-700'}`}>{label}</p>
                  <p className="text-xs text-slate-400 mt-1">{desc}</p>
                </button>
              ))}
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => setStep(5)} className={btnBack}>← Back</button>
              <button onClick={getConsultation} disabled={!profile.dreamCompany || !profile.priority} className={`${btn} flex-[2]`}>🧠 Get AI Analysis →</button>
            </div>
          </div>
        )}

        {/* STEP 7: Results */}
        {step === 7 && (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <span className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.3em]">✓ Analysis Complete</span>
            <h2 className="text-3xl font-black text-slate-900 mt-1 mb-1">AI Recommendations</h2>
            <p className="text-slate-400 text-sm mb-6">Choose a domain to generate your personalised 6-month roadmap</p>
            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {suggestions.map((s, i) => (
                <div key={i} onClick={() => generateRoadmap(s.domain)}
                  className="p-5 border border-slate-100 bg-white rounded-3xl hover:border-blue-500 hover:bg-blue-50/30 hover:shadow-xl cursor-pointer transition-all duration-300 group">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-black text-lg text-slate-800 group-hover:text-blue-700">{s.domain}</h3>
                    <div className="flex items-center gap-2 shrink-0 ml-4">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: `${s.matchScore || 70}%` }} />
                      </div>
                      <span className="text-xs font-black text-blue-600">{s.matchScore || 70}%</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 italic leading-relaxed mb-3">"{s.analysis}"</p>
                  <div className="flex gap-4 text-xs text-slate-400 font-bold">
                    <span>💰 {s.salaryRange || '6-15 LPA'}</span>
                    <span>🏢 {(s.topCompanies || []).slice(0, 2).join(', ')}</span>
                  </div>
                  <div className="flex gap-1.5 mt-3 flex-wrap">
                    {(s.requiredSkills || []).slice(0, 4).map((sk, j) => (
                      <span key={j} className="px-2 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-100">{sk}</span>
                    ))}
                  </div>
                  <div className="mt-4 text-[10px] font-black text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest flex items-center gap-1">
                    Build My Roadmap →
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setStep(6)} className="w-full mt-4 text-slate-400 text-xs font-bold hover:text-slate-600 transition">← Change Profile</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CompleteProfile;
