import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3000/api';

function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await axios.get(`${API}/user/me`, { headers: { Authorization: `Bearer ${token}` } });
        setUser(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchUser();
  }, []);

  const hasRoadmap = user?.roadmap?.targetDomain;
  const progress = hasRoadmap
    ? Math.round((user.roadmap.roadmapData.filter(m => m.isCompleted).length / user.roadmap.roadmapData.length) * 100)
    : 0;

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <p className="mt-4 font-black text-slate-400 uppercase tracking-widest text-xs">Loading</p>
    </div>
  );

  const cards = [
    {
      to: hasRoadmap ? '/roadmap' : '/questions',
      icon: hasRoadmap ? '✨' : '🗺️',
      iconBg: 'bg-blue-50 text-blue-600',
      accent: 'from-blue-500/10',
      title: 'My Roadmap',
      desc: hasRoadmap
        ? `Active: ${user.roadmap.targetDomain}. ${progress}% completed — keep going!`
        : 'Start your AI-generated 6-month career roadmap.',
      link: hasRoadmap ? 'Track Progress' : 'Get Started',
      linkColor: 'text-blue-600',
      badge: hasRoadmap ? `${progress}%` : null,
      badgeColor: 'bg-blue-100 text-blue-700'
    },
    {
      to: '/questions',
      icon: '🧠',
      iconBg: 'bg-indigo-50 text-indigo-600',
      accent: 'from-indigo-500/10',
      title: 'AI Consultant',
      desc: 'Get deep market analysis and career recommendations tailored to your specific tech stack.',
      link: 'Start Session',
      linkColor: 'text-indigo-600',
    },
    {
      to: '/detector',
      icon: '🛡️',
      iconBg: 'bg-red-50 text-red-600',
      accent: 'from-red-500/10',
      title: 'Job Fraud Detector',
      desc: 'Instantly verify any job posting with 8-signal AI analysis. Protect yourself from scams.',
      link: 'Analyze Job',
      linkColor: 'text-red-600',
      badge: 'NEW',
      badgeColor: 'bg-red-100 text-red-700'
    },
    {
      to: '/jobs',
      icon: '🔍',
      iconBg: 'bg-emerald-50 text-emerald-600',
      accent: 'from-emerald-500/10',
      title: 'Smart Job Search',
      desc: 'Real-time job matches from India market, ranked by AI based on your skills and roadmap.',
      link: 'Find Jobs',
      linkColor: 'text-emerald-600',
    },
  ];

  return (
    <div className="p-6 md:p-14 max-w-7xl mx-auto min-h-screen">
      {/* Header */}
      <div className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <p className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em] mb-2">Dashboard</p>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
          Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            {user?.name?.split(' ')[0] || 'Explorer'}
          </span> 👋
        </h1>
        {hasRoadmap && (
          <div className="mt-4 flex items-center gap-4 bg-white border border-blue-100 rounded-2xl p-4 max-w-lg">
            <div className="flex-1">
              <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Current Path: {user.roadmap.targetDomain}</p>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <span className="text-2xl font-black text-blue-600">{progress}%</span>
          </div>
        )}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="group relative overflow-hidden bg-white/90 backdrop-blur-md p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-500 flex flex-col justify-between min-h-[280px]"
            style={{ animationDelay: `${i * 100}ms` }}>
            <div className={`absolute top-0 right-0 w-48 h-48 bg-gradient-to-br ${card.accent} to-transparent rounded-full -mr-24 -mt-24 transition-transform group-hover:scale-150 duration-700`} />
            <div className="relative">
              <div className="flex items-start justify-between mb-5">
                <div className={`w-14 h-14 rounded-2xl ${card.iconBg} flex items-center justify-center text-2xl transition-transform duration-500 group-hover:rotate-12`}>
                  {card.icon}
                </div>
                {card.badge && (
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${card.badgeColor}`}>{card.badge}</span>
                )}
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">{card.title}</h3>
              <p className="text-slate-500 font-medium text-sm leading-relaxed">{card.desc}</p>
            </div>
            <Link to={card.to} className={`relative mt-6 inline-flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] transition-all group-hover:gap-4 ${card.linkColor}`}>
              {card.link} <span className="text-base">→</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
