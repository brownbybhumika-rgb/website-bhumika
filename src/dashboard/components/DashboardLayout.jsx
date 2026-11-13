import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSalon } from '../context/SalonContext';
import WhatsAppActionModal from './WhatsAppActionModal';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { 
  Calendar, 
  Receipt, 
  Package, 
  MessageSquare, 
  Users, 
  Settings, 
  LayoutDashboard, 
  LogOut, 
  Sparkles, 
  Menu, 
  X, 
  Plus, 
  ExternalLink, 
  AlertTriangle, 
  ShieldCheck, 
  Clock, 
  Database,
  ArrowRightLeft,
  Scissors,
  Landmark,
  Gift,
  HeartHandshake,
  BarChart3
} from 'lucide-react';

export default function DashboardLayout() {
  const { currentUser, isAdmin, logout, switchRole } = useAuth();
  const { todayStats, lowStockItems, staff, cashRegister, leads, clientPackages } = useSalon();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/dashboard/login');
  };

  const isRegisterOpen = cashRegister?.status === 'open';

  const navItems = [
    {
      name: 'Overview',
      path: '/dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      name: 'Scheduler',
      path: '/dashboard/appointments',
      icon: Calendar,
      badge: todayStats.appointmentsCount > 0 ? `${todayStats.appointmentsCount} Today` : null,
      badgeColor: 'bg-champagne-500/20 text-champagne-300 border-champagne-500/30'
    },
    {
      name: 'Rate Card & POS',
      path: '/dashboard/billing',
      icon: Receipt,
      badge: `₹${todayStats.revenue.toLocaleString('en-IN')}`,
      badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    },
    {
      name: 'Cash Register (Z-Report)',
      path: '/dashboard/cash-register',
      icon: Landmark,
      badge: isRegisterOpen ? 'Live Float' : 'Closed',
      badgeColor: isRegisterOpen 
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' 
        : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    },
    {
      name: 'Memberships & Passes',
      path: '/dashboard/packages',
      icon: Gift,
      badge: todayStats.activePackagesCount > 0 ? `${todayStats.activePackagesCount} Active` : null,
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    },
    {
      name: 'Bridal Leads Pipeline',
      path: '/dashboard/leads',
      icon: HeartHandshake,
      badge: todayStats.activeLeadsCount > 0 ? `${todayStats.activeLeadsCount} Leads` : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    },
    {
      name: 'Inventory & Chemical BOM',
      path: '/dashboard/inventory',
      icon: Package,
      badge: lowStockItems.length > 0 ? `${lowStockItems.length} Low` : null,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    },
    {
      name: 'Analytics & GST Reports',
      path: '/dashboard/reports',
      icon: BarChart3,
      badge: 'GSTR-1',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    },
    {
      name: 'WhatsApp Marketing CRM',
      path: '/dashboard/marketing',
      icon: MessageSquare,
      badge: 'Hub',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    },
    {
      name: 'Client Directory',
      path: '/dashboard/clients',
      icon: Users,
      badge: `${todayStats.totalClients}`,
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    },
    {
      name: 'Staff & Artist Roster',
      path: '/dashboard/staff',
      icon: Scissors,
      badge: `${staff.length} Artists`,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    },
    {
      name: 'Settings & Supabase',
      path: '/dashboard/settings',
      icon: Settings,
      badge: null
    }
  ];

  return (
    <div className="min-h-screen bg-espresso-950 text-champagne-100 flex flex-col md:flex-row antialiased selection:bg-champagne-500/30 selection:text-champagne-200">
      
      {/* GLOBAL WHATSAPP ACTION MODAL */}
      <WhatsAppActionModal />

      {/* MOBILE TOPBAR */}
      <div className="md:hidden flex items-center justify-between p-4 bg-espresso-900 border-b border-champagne-500/20 sticky top-0 z-40">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-champagne-400 to-amber-600 flex items-center justify-center text-espresso-950 font-serif font-bold text-sm shadow-md">
            B
          </div>
          <div>
            <h1 className="font-serif text-sm tracking-wider text-warmIvory uppercase font-medium">Bhūmika Atelier</h1>
            <p className="text-[10px] font-mono text-champagne-400/80">Dingg Salon Cloud OS</p>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-espresso-800 text-champagne-300 border border-champagne-500/20"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* SIDEBAR NAVIGATION */}
      <aside 
        className={`fixed md:sticky top-0 left-0 bottom-0 z-40 w-72 bg-espresso-900/95 md:bg-espresso-900 border-r border-champagne-500/20 backdrop-blur-xl flex flex-col justify-between transition-transform duration-300 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-champagne-500/20">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-champagne-400 via-amber-500 to-amber-700 flex items-center justify-center text-espresso-950 font-serif font-black text-xl shadow-lg shadow-champagne-500/20">
                B
              </div>
              <div>
                <h1 className="font-serif text-lg tracking-[0.2em] text-warmIvory uppercase font-light">
                  BHŪMIKA
                </h1>
                <p className="text-[9px] font-mono uppercase tracking-[0.25em] text-champagne-400">
                  Salon Cloud OS • Pune
                </p>
              </div>
            </div>

            {/* Supabase Status Pill */}
            <div className="mt-3 flex items-center justify-between px-3 py-1.5 rounded-xl bg-espresso-950/70 border border-champagne-500/20 text-[10px] font-mono">
              <div className="flex items-center space-x-1.5">
                <span className={`w-2 h-2 rounded-full ${isSupabaseConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span className="text-champagne-300/80">
                  {isSupabaseConfigured ? 'Supabase Live' : 'Hybrid Local DB'}
                </span>
              </div>
              <Database className="w-3 h-3 text-champagne-400" />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-270px)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono tracking-wider transition-all duration-200 group ${
                      isActive
                        ? 'bg-gradient-to-r from-champagne-500/25 to-amber-600/15 text-champagne-100 border border-champagne-500/40 shadow-md font-semibold'
                        : 'text-champagne-300/70 hover:text-champagne-100 hover:bg-espresso-800/60 border border-transparent'
                    }`
                  }
                >
                  <div className="flex items-center space-x-2.5 truncate mr-2">
                    <Icon className="w-4 h-4 text-champagne-400 group-hover:scale-110 transition-transform shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[9px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${
                        item.badgeColor || 'bg-espresso-800 text-champagne-400 border-champagne-500/20'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Profile & Footer Controls */}
        <div className="p-4 border-t border-champagne-500/20 bg-espresso-950/60">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2.5">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                alt={currentUser?.fullName || 'User'}
                className="w-9 h-9 rounded-xl object-cover border border-champagne-500/40"
              />
              <div className="overflow-hidden">
                <p className="text-xs font-medium text-warmIvory truncate max-w-[110px]">
                  {currentUser?.fullName}
                </p>
                <div className="flex items-center space-x-1">
                  <span className={`text-[9px] uppercase font-mono px-1.5 py-0.2 rounded font-semibold ${
                    isAdmin 
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {currentUser?.role}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Role Switcher */}
            <button
              onClick={() => switchRole(isAdmin ? 'staff' : 'admin')}
              title={`Switch to ${isAdmin ? 'Staff' : 'Admin'} View`}
              className="p-1.5 rounded-xl bg-espresso-800 hover:bg-espresso-700 text-champagne-400 hover:text-champagne-100 border border-champagne-500/20 transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center space-x-1 px-2 py-2 rounded-xl bg-espresso-800 hover:bg-espresso-700 text-champagne-300 border border-champagne-500/20 transition-colors"
            >
              <span>Salon Site</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center space-x-1 px-2 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/20 transition-colors"
            >
              <LogOut className="w-3 h-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* TOPBAR */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-espresso-900/50 border-b border-champagne-500/20 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-xs font-mono text-champagne-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>PUNE ATELIER: Goodluck Chowk, FC Road</span>
            </div>
            {todayStats.inChairCount > 0 && (
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                ✂️ {todayStats.inChairCount} In-Chair Now
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {/* Quick Actions */}
            <button
              onClick={() => navigate('/dashboard/appointments?action=new')}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-espresso-800 hover:bg-espresso-700 border border-champagne-500/30 text-champagne-200 text-xs font-mono uppercase tracking-wider transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-champagne-400" />
              <span>New Booking</span>
            </button>

            <button
              onClick={() => navigate('/dashboard/billing?action=pos')}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 hover:brightness-110 text-xs font-mono uppercase tracking-wider font-semibold shadow-md shadow-champagne-500/20 transition-all"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Express POS Bill</span>
            </button>
          </div>
        </header>

        {/* DYNAMIC PAGE OUTLET */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
