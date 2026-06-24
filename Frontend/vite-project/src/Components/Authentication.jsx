import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:3000/api/user';

function Authentication() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsLoading(true);
    setMessage({ text: isLogin ? 'Signing in...' : 'Creating account...', type: 'info' });

    try {
      let res;
      if (e?.isGoogle) {
        res = await axios.post(`${API}/google`, { credential: e.credential });
      } else {
        const endpoint = isLogin ? '/login' : '/register';
        const payload = isLogin ? { email, password } : { email, password, name };
        res = await axios.post(`${API}${endpoint}`, payload);
      }

      localStorage.setItem('token', res.data.token);
      setMessage({ text: 'Success! Redirecting...', type: 'success' });
      setTimeout(() => navigate('/home'), 1000);
    } catch (err) {
      setIsLoading(false);
      setMessage({ text: err.response?.data?.msg || 'Something went wrong. Try again.', type: 'error' });
    }
  };

  const inp = "w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all text-slate-700 font-medium placeholder-slate-300 text-sm";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
            <span className="text-white font-black text-2xl">SC</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">SmartCareer</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">AI-Powered Career Intelligence Platform</p>
        </div>

        {/* Card */}
        <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_60px_-10px_rgba(0,0,0,0.1)] border border-white/80 p-8">

          {/* Tab switcher */}
          <div className="flex bg-slate-50 rounded-2xl p-1 mb-8">
            <button onClick={() => { setIsLogin(true); setMessage({ text: '', type: '' }); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-black transition-all ${isLogin ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
              Sign In
            </button>
            <button onClick={() => { setIsLogin(false); setMessage({ text: '', type: '' }); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-black transition-all ${!isLogin ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>
              Register
            </button>
          </div>

          {/* Google login */}
          <div className="flex justify-center mb-6">
            <GoogleLogin
              onSuccess={res => handleAuth({ isGoogle: true, credential: res.credential })}
              onError={() => setMessage({ text: 'Google Auth Failed', type: 'error' })}
              shape="pill"
              text={isLogin ? 'signin_with' : 'signup_with'}
            />
          </div>

          <div className="relative flex items-center mb-6">
            <div className="flex-grow border-t border-slate-100" />
            <span className="flex-shrink mx-4 text-slate-300 text-xs font-black uppercase tracking-widest">or</span>
            <div className="flex-grow border-t border-slate-100" />
          </div>

          {/* Message */}
          {message.text && (
            <div className={`mb-4 p-3.5 rounded-2xl text-xs text-center font-bold ${
              message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100'
              : message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
              : 'bg-blue-50 text-blue-600 border border-blue-100'
            }`}>
              {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-3">
            {!isLogin && (
              <input type="text" placeholder="Full Name" required disabled={isLoading}
                className={inp} value={name} onChange={e => setName(e.target.value)} />
            )}
            <input type="email" placeholder="Email Address" required disabled={isLoading}
              className={inp} value={email} onChange={e => setEmail(e.target.value)} />
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} placeholder="Password" required disabled={isLoading}
                className={`${inp} pr-12`} value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold">
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black py-4 rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-blue-200 active:scale-[0.98] disabled:opacity-50 text-sm uppercase tracking-widest mt-2">
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </span>
              ) : isLogin ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 font-medium mt-6">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setIsLogin(!isLogin); setMessage({ text: '', type: '' }); }}
              className="text-blue-600 font-black hover:underline">
              {isLogin ? 'Register here' : 'Sign in'}
            </button>
          </p>
        </div>

        <p className="text-center text-xs text-slate-400 font-medium mt-6">
          AI-powered career guidance for students in India 🇮🇳
        </p>
      </div>
    </div>
  );
}

export default Authentication;
