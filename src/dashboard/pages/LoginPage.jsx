import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, STAFF_CREDENTIALS } from '../context/AuthContext';
import { INITIAL_STAFF } from '../services/seedData';
import { 
  Lock, 
  Mail, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus,
  LogIn
} from 'lucide-react';

export default function LoginPage() {
  const { login, signUp, quickLoginAs } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [roleTitle, setRoleTitle] = useState('Senior Stylist');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please provide email and password.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        navigate(from, { replace: true });
      } else {
        await signUp({
          email,
          password,
          fullName: fullName || email.split('@')[0],
          role: 'staff',
          roleTitle: roleTitle || 'Stylist'
        });
        setSuccess('Account registered successfully with Supabase Auth!');
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 1000);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (staffId) => {
    setError('');
    setLoading(true);
    try {
      await quickLoginAs(staffId);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Quick login error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-espresso-950 text-champagne-100 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden antialiased selection:bg-champagne-500/30 selection:text-champagne-200">
      
      {/* Background Ambience */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-champagne-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Glass Card */}
      <div className="relative max-w-md w-full bg-espresso-900/90 border border-champagne-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-2xl my-6">
        
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-champagne-400 via-amber-500 to-amber-700 text-espresso-950 font-serif font-black text-2xl shadow-xl shadow-champagne-500/25 mb-3">
            B
          </div>
          <h1 className="font-serif text-2xl text-warmIvory tracking-[0.15em] uppercase font-light">
            BHŪMIKA
          </h1>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400 mt-1">
            Studio Management Suite • Pune
          </p>
          <div className="mt-2.5 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-espresso-950/80 border border-champagne-500/20 text-[10px] font-mono text-champagne-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Supabase Cloud Auth & JWT Guard</span>
          </div>
        </div>

        {/* Auth Mode Tabs */}
        <div className="flex rounded-2xl bg-espresso-950 p-1 border border-champagne-500/20 mb-5 text-xs font-mono">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              mode === 'login'
                ? 'bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-bold shadow-md'
                : 'text-champagne-400 hover:text-champagne-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Staff Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              mode === 'signup'
                ? 'bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-bold shadow-md'
                : 'text-champagne-400 hover:text-champagne-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register Staff</span>
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/30 flex items-center space-x-2 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {success && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/30 flex items-center space-x-2 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 mb-6">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300/80 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Natasha Poonawalla"
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3.5 py-2.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 font-sans"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300/80 mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="e.g. Senior Colorist / Stylist"
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3.5 py-2.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 font-sans"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300/80 mb-1">
              Atelier Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-champagne-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bhumika@brownbybhumika.com"
                className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl pl-10 pr-4 py-2.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 font-sans"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-champagne-300/80">
                Password
              </label>
              {mode === 'login' && (
                <span className="text-[10px] font-mono text-champagne-500">
                  Default: Bhumika@2026
                </span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-champagne-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl pl-10 pr-10 py-2.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-champagne-500 hover:text-champagne-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center space-x-2 py-3 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold font-mono text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/25 transition-all disabled:opacity-60"
          >
            <span>{loading ? 'Authenticating with Supabase...' : mode === 'login' ? 'Sign In to Dashboard' : 'Register Account in Supabase'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Access Switcher */}
        <div className="pt-4 border-t border-champagne-500/20">
          <p className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 text-center mb-2.5">
            Instant 1-Click Login (Live Supabase Accounts)
          </p>

          <div className="space-y-2">
            {[
              { id: 'staff-1', name: 'Bhumika', role: 'admin', roleTitle: 'Creative Director & Founder', email: 'bhumika@brownbybhumika.com' },
              { id: 'staff-2', name: 'Marco', role: 'staff', roleTitle: 'Master Barber & Men Stylist', email: 'marco@brownbybhumika.com' },
              { id: 'staff-3', name: 'Priya Sharma', role: 'staff', roleTitle: 'Senior Colorist & Balayage', email: 'priya@brownbybhumika.com' },
              { id: 'staff-4', name: 'Ananya Deshmukh', role: 'staff', roleTitle: 'Skin Aesthetician & Makeup', email: 'ananya@brownbybhumika.com' }
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin(st.id)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-espresso-950/80 hover:bg-espresso-850 border border-champagne-500/20 hover:border-champagne-500/40 text-left transition-all group"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-medium text-warmIvory group-hover:text-champagne-300">
                      {st.name}
                    </span>
                    <span className={`text-[8px] uppercase font-mono px-1.5 py-0.2 rounded font-bold ${
                      st.role === 'admin' 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {st.role}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-champagne-400/70">
                    {st.email}
                  </p>
                </div>

                <span className="text-[10px] font-mono text-champagne-400 group-hover:text-amber-400 flex items-center space-x-1">
                  <span>Sign In</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer Link */}
        <div className="mt-5 text-center">
          <a
            href="/"
            className="text-[11px] font-mono text-champagne-400 hover:text-champagne-200 underline decoration-champagne-500/30 underline-offset-4"
          >
            ← Back to Public Website
          </a>
        </div>

      </div>
    </div>
  );
}
