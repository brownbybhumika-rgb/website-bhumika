import React from 'react';
import { useSalon } from '../context/SalonContext';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { 
  Settings as SettingsIcon, 
  Database, 
  Building2, 
  Users
} from 'lucide-react';

export default function SettingsPage() {
  const { staff } = useSalon();

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-5xl">
      
      {/* 1. HEADER */}
      <div className="bg-espresso-900/80 p-6 rounded-3xl border border-champagne-500/20 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-champagne-500/20 border border-champagne-500/30 flex items-center justify-center text-champagne-400">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400">
              System Configuration
            </span>
            <h2 className="font-serif text-2xl text-warmIvory">Atelier Settings</h2>
          </div>
        </div>
      </div>

      {/* 2. SYSTEM STATUS */}
      <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-champagne-500/15">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-champagne-400" />
            <h3 className="font-serif text-lg text-warmIvory">Studio Data Sync</h3>
          </div>
          <span className={`text-xs font-mono uppercase px-3 py-1 rounded-full border ${
            isSupabaseConfigured 
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
          }`}>
            {isSupabaseConfigured ? '● Live Sync Active' : '● Offline Mode'}
          </span>
        </div>

        <p className="text-xs text-champagne-300/80 leading-relaxed">
          Appointments, client profiles, invoices, inventory, and staff rosters sync in real time across studio devices.
        </p>
      </div>

      {/* 3. BUSINESS PROFILE */}
      <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
        <div className="flex items-center space-x-2 pb-3 border-b border-champagne-500/15">
          <Building2 className="w-5 h-5 text-champagne-400" />
          <h3 className="font-serif text-lg text-warmIvory">Pune Studio Information</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="bg-espresso-950 p-4 rounded-2xl border border-champagne-500/15 space-y-1">
            <span className="text-champagne-400 uppercase text-[10px]">Studio Brand</span>
            <p className="text-warmIvory font-serif text-base">Brown by Bhumika</p>
            <p className="text-champagne-300">Unisex Salon | Hair | Skin | Nails | Makeup</p>
          </div>

          <div className="bg-espresso-950 p-4 rounded-2xl border border-champagne-500/15 space-y-1">
            <span className="text-champagne-400 uppercase text-[10px]">Location & Address</span>
            <p className="text-warmIvory">Goodluck Chowk, Ferguson College Road</p>
            <p className="text-champagne-400/80">Deccan Gymkhana, Pune 411004, Maharashtra</p>
          </div>

          <div className="bg-espresso-950 p-4 rounded-2xl border border-champagne-500/15 space-y-1">
            <span className="text-champagne-400 uppercase text-[10px]">Concierge Contact</span>
            <p className="text-warmIvory">+91 98230 45678 (WhatsApp Verified)</p>
            <p className="text-champagne-400/80">atelier@brownbybhumika.com</p>
          </div>

          <div className="bg-espresso-950 p-4 rounded-2xl border border-champagne-500/15 space-y-1">
            <span className="text-champagne-400 uppercase text-[10px]">Operating Hours</span>
            <p className="text-warmIvory">Tue – Sun: 10:00 AM – 8:00 PM</p>
            <p className="text-champagne-400/80">Monday: By VIP Appointment Only</p>
          </div>
        </div>
      </div>

      {/* 4. STAFF ROSTER & COMMISSIONS */}
      <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
        <div className="flex items-center space-x-2 pb-3 border-b border-champagne-500/15">
          <Users className="w-5 h-5 text-champagne-400" />
          <h3 className="font-serif text-lg text-warmIvory">Staff Roster & Commission Matrix</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {staff.map(st => (
            <div
              key={st.id}
              className="p-4 rounded-2xl bg-espresso-950 border border-champagne-500/15 flex items-center space-x-3"
            >
              <img
                src={st.avatar}
                alt={st.fullName}
                className="w-10 h-10 rounded-xl object-cover border border-champagne-500/30"
              />
              <div>
                <p className="text-xs font-semibold text-warmIvory">{st.fullName}</p>
                <p className="text-[10px] font-mono text-champagne-400/80">{st.roleTitle}</p>
                <span className="text-[9px] font-mono text-emerald-400">
                  Commission: {st.commissionRate}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
