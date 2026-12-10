import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Lock, 
  Mail, 
  ArrowRight, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide email and password.');
      return;
    }

    setLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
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
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-champagne-400 via-amber-500 to-amber-700 text-espresso-950 font-serif font-black text-2xl shadow-xl shadow-champagne-500/25 mb-3">
            B
          </div>
          <h1 className="font-serif text-2xl text-warmIvory tracking-[0.15em] uppercase font-light">
            BHŪMIKA
          </h1>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400 mt-1">
            Studio Management Suite • Pune
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/30 flex items-center space-x-2 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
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
                placeholder="name@brownbybhumika.com"
                className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl pl-10 pr-4 py-2.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300/80 mb-1">
              Password
            </label>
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
            <span>{loading ? 'Signing In...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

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
