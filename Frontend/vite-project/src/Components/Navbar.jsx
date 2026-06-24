import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3000/api';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [user, setUser] = useState({ name: 'User', email: '' });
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

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRoadmap');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/home', label: 'Home', icon: '🏠' },
    { to: '/questions', label: 'AI Consultant', icon: '🧠' },
    { to: '/roadmap', label: 'Roadmap', icon: '✨' },
    { to: '/detector', label: 'Fraud Detector', icon: '🛡️' },
    { to: '/jobs', label: 'Jobs', icon: '🔍' },
  ];

  return (
    <nav className="bg-white/90 backdrop-blur-lg shadow-sm border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">

          {/* Logo + mobile hamburger */}
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link to="/home" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-sm">SC</span>
              </div>
              <span className="text-lg font-black text-slate-800 tracking-tight hidden sm:block">SmartCareer</span>
            </Link>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon }) => (
              <Link key={to} to={to}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${isActive(to)
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}>
                <span className="text-base">{icon}</span>
                {label}
              </Link>
            ))}
          </div>

          {/* Profile dropdown */}
          <div className="flex items-center">
            <div className="relative">
              <button onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2.5 bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-2xl border border-slate-200 transition active:scale-95">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-black text-xs uppercase shadow-inner">
                  {user.name?.charAt(0) || 'U'}
                </div>
                <span className="hidden sm:block text-sm font-bold text-slate-700">
                  {loading ? '...' : user.name?.split(' ')[0]}
                </span>
                <svg className={`w-4 h-4 text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-100 rounded-3xl shadow-2xl p-4 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="pb-3 border-b border-slate-50 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-sm uppercase">
                          {user.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="font-black text-slate-800 text-sm">{user.name}</p>
                          <p className="text-xs text-slate-400 font-medium truncate">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    {navLinks.map(({ to, label, icon }) => (
                      <Link key={to} to={to} onClick={() => setIsProfileOpen(false)}
                        className={`flex items-center gap-3 text-sm font-bold p-2.5 rounded-xl mb-1 transition ${isActive(to) ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                        <span>{icon}</span> {label}
                      </Link>
                    ))}

                    <div className="border-t border-slate-50 mt-2 pt-2">
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 text-sm font-bold text-red-600 hover:bg-red-50 p-2.5 rounded-xl transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile slide-out menu */}
      <div className={`fixed inset-0 z-[100] md:hidden transition-all duration-300 ${isMobileOpen ? 'visible' : 'invisible'}`}>
        <div className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${isMobileOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setIsMobileOpen(false)} />
        <div className={`absolute left-0 top-0 h-full w-72 bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-6 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-sm">SC</span>
              </div>
              <span className="text-lg font-black text-slate-800">SmartCareer</span>
            </div>
            <button onClick={() => setIsMobileOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-grow p-6 space-y-2">
            {navLinks.map(({ to, label, icon }) => (
              <Link key={to} to={to} onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-4 p-3.5 rounded-2xl font-bold text-sm transition ${isActive(to) ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                <span className="text-xl">{icon}</span>{label}
              </Link>
            ))}
          </div>

          <div className="p-6 border-t bg-slate-50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-sm uppercase">
                {user.name?.charAt(0) || 'U'}
              </div>
              <div>
                <p className="font-black text-slate-800 text-sm">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <button onClick={handleLogout}
              className="w-full bg-red-600 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-red-200 hover:bg-red-700 transition active:scale-95">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
