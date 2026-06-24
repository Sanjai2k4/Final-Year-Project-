import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API = 'http://localhost:3000/api';

function JobBoard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API}/jobs/match`, { headers: { Authorization: `Bearer ${token}` } });
        setJobs(res.data.sort((a, b) => b.matchScore - a.matchScore));
      } catch (err) {
        setError(err.response?.data?.msg || 'Failed to fetch jobs. Ensure your roadmap is set.');
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <div className="w-14 h-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      <p className="mt-6 font-black text-slate-400 uppercase tracking-[0.3em] text-xs">Scanning Indian Job Market...</p>
      <p className="text-slate-300 text-xs font-medium mt-2">Matching with your skills & roadmap</p>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-10 text-center">
      <div className="text-6xl mb-4">⚠️</div>
      <h2 className="text-2xl font-black text-slate-800 mb-2">Could Not Load Jobs</h2>
      <p className="text-slate-500 font-medium mb-6 max-w-md">{error}</p>
      <Link to="/questions" className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition">
        Set Up Roadmap First →
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 md:px-14 py-8">
        <div className="max-w-7xl mx-auto flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.3em] mb-1 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Real-time Match Analysis
            </p>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Matched Roles</h1>
            <p className="text-slate-400 font-medium text-sm mt-1">{jobs.length} positions found and ranked for you</p>
          </div>
          <Link to="/detector" className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-100 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-red-100 transition">
            🛡️ Verify A Job
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-14 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => {
            const score = job.matchScore;
            const scoreColor = score >= 80 ? 'emerald' : score >= 60 ? 'blue' : 'slate';
            return (
              <div key={job.id} className="group bg-white p-7 rounded-[2.5rem] border border-slate-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden">
                      {job.logo
                        ? <img src={job.logo} alt={job.company} className="w-full h-full object-contain p-1" onError={e => e.target.style.display = 'none'} />
                        : <span className="font-black text-slate-600 text-lg">{job.company?.charAt(0) || '?'}</span>}
                    </div>
                    <div className={`px-3 py-1.5 rounded-xl bg-${scoreColor}-50 border border-${scoreColor}-100`}>
                      <p className={`font-black text-sm text-${scoreColor}-700`}>{score}%</p>
                      <p className={`text-[9px] font-black text-${scoreColor}-500 uppercase tracking-widest`}>Match</p>
                    </div>
                  </div>

                  <h3 className="text-lg font-black text-slate-800 leading-tight mb-1 group-hover:text-blue-600 transition-colors">{job.title}</h3>
                  <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">{job.company}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-400 font-medium mb-5">
                    <span>📍 {job.location}</span>
                    {job.jobType && <span>💼 {job.jobType}</span>}
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-5">
                    <p className="text-slate-600 text-xs font-medium leading-relaxed italic">"{job.analysis}"</p>
                  </div>

                  {/* Match score bar */}
                  <div className="mb-2">
                    <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                      <span>Compatibility</span><span>{score}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full bg-${scoreColor}-500 rounded-full transition-all duration-700`} style={{ width: `${score}%` }} />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <a href={job.applyLink} target="_blank" rel="noreferrer"
                    className="flex-1 text-center bg-slate-900 text-white font-black py-3.5 rounded-2xl text-[10px] uppercase tracking-[0.15em] hover:bg-blue-600 transition-all shadow-md shadow-slate-200 active:scale-95">
                    Apply Now →
                  </a>
                  <Link to="/detector" state={{ jobTitle: job.title, companyName: job.company }}
                    className="px-4 py-3.5 bg-red-50 text-red-500 border border-red-100 rounded-2xl text-[10px] font-black hover:bg-red-100 transition-all" title="Check if real">
                    🛡️
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default JobBoard;
