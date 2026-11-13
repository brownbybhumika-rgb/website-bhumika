import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Sparkles, ArrowRight } from 'lucide-react';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading, switchRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-espresso-950 flex flex-col items-center justify-center text-champagne-300">
        <div className="w-10 h-10 border-2 border-champagne-500/20 border-t-champagne-400 rounded-full animate-spin mb-4" />
        <span className="font-serif tracking-widest text-sm uppercase">Authenticating Atelier Security...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/dashboard/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-espresso-900/90 border border-amber-500/40 rounded-3xl p-8 text-center shadow-2xl backdrop-blur-xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 text-amber-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl text-warmIvory mb-2">Restricted Studio Area</h2>
          <p className="text-champagne-300/70 text-sm mb-6 leading-relaxed">
            This module (Financial Analytics, Inventory Reorder, and WhatsApp Broadcast Campaigns) requires <strong className="text-amber-400">Admin Permissions</strong>. You are currently viewing as Staff.
          </p>
          <button
            onClick={() => switchRole('admin')}
            className="w-full inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-medium font-mono text-xs uppercase tracking-widest hover:brightness-110 shadow-lg shadow-champagne-500/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Switch to Admin Mode for Demo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return children;
}
