import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSalon } from '../context/SalonContext';
import { 
  Calendar, 
  Receipt, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  Clock, 
  Phone, 
  MessageSquare, 
  Plus, 
  CheckCircle2, 
  ArrowUpRight, 
  Sparkles,
  Scissors,
  Landmark,
  Gift,
  HeartHandshake,
  BarChart3
} from 'lucide-react';

export default function DashboardHome() {
  const { currentUser, isAdmin } = useAuth();
  const { 
    todayStats, 
    appointments, 
    invoices, 
    lowStockItems, 
    cashRegister,
    leads,
    clientPackages,
    updateAppointmentStatus, 
    triggerWhatsAppMessage 
  } = useSalon();
  const navigate = useNavigate();

  const todayStr = new Date().toLocaleDateString('en-CA');
  const todayAppointments = appointments.filter(a => a.date === todayStr);
  const pendingBookings = appointments.filter(a => a.status === 'pending');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'in_chair':
        return { label: 'In-Chair', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30 animate-pulse' };
      case 'confirmed':
        return { label: 'Confirmed', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
      case 'completed':
        return { label: 'Completed', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
      case 'pending':
        return { label: 'Pending', color: 'bg-champagne-500/20 text-champagne-300 border-champagne-500/30' };
      default:
        return { label: status, color: 'bg-espresso-800 text-champagne-400 border-champagne-500/20' };
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      
      {/* 1. WELCOME & ATELIER PULSE BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-espresso-900 via-espresso-850 to-espresso-900 border border-champagne-500/30 p-6 sm:p-8 shadow-2xl">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-champagne-500/10 to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
              <span>ATELIER DASHBOARD • GOODLUCK CHOWK, PUNE</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-warmIvory font-light">
              Welcome, {currentUser?.fullName}
            </h2>
            <p className="text-xs text-champagne-300/70 mt-1 max-w-xl leading-relaxed">
              Real-time salon operations active. Today is {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/dashboard/appointments?action=new')}
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-espresso-850 hover:bg-espresso-800 border border-champagne-500/30 text-champagne-200 text-xs font-mono uppercase tracking-wider transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-champagne-400" />
              <span>New Appointment</span>
            </button>
            <button
              onClick={() => navigate('/dashboard/billing?action=pos')}
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/20 transition-all"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Express POS</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. EXECUTIVE KPIS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Today's Revenue */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400">
              Today's Revenue
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-light text-warmIvory">
            ₹{todayStats.revenue.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1">
            Across {invoices.length} billed invoices
          </p>
        </div>

        {/* KPI 2: Today's Bookings */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400">
              Appointments Today
            </span>
            <div className="w-8 h-8 rounded-xl bg-champagne-500/10 border border-champagne-500/20 flex items-center justify-center text-champagne-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-light text-warmIvory">
            {todayStats.appointmentsCount}
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1">
            {todayStats.inChairCount} in-service right now
          </p>
        </div>

        {/* KPI 3: In-Chair Active */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-amber-500/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300">
              Active In-Chair
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 animate-pulse">
              <Scissors className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-light text-warmIvory flex items-center space-x-2">
            <span>{todayStats.inChairCount}</span>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          </div>
          <p className="text-[11px] font-mono text-amber-300/80 mt-1">
            Live station floor load
          </p>
        </div>

        {/* KPI 4: Inventory Alert */}
        <div className={`rounded-2xl p-5 border shadow-lg ${
          lowStockItems.length > 0 
            ? 'bg-rose-950/30 border-rose-500/30' 
            : 'bg-espresso-900/80 border-champagne-500/20'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-rose-300">
              Low Stock Alerts
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-serif font-light text-warmIvory">
            {lowStockItems.length} Items
          </div>
          <p className="text-[11px] font-mono text-rose-300/70 mt-1">
            {lowStockItems.length > 0 ? 'Requires immediate restock' : 'All stock levels optimal'}
          </p>
        </div>

      </div>

      {/* 2.5 DINGG SALON ENTERPRISE SUITE PULSE */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Cash Register Pulse */}
        <div 
          onClick={() => navigate('/dashboard/cash-register')}
          className="p-5 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 hover:border-champagne-500/40 transition-all cursor-pointer shadow-md group backdrop-blur-md"
        >
          <div className="flex items-center justify-between text-xs font-mono text-champagne-400 mb-2">
            <span className="flex items-center space-x-1.5">
              <Landmark className="w-4 h-4 text-amber-400" />
              <span className="uppercase">Cash Drawer & Z-Report</span>
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${
              cashRegister?.status === 'open' 
                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' 
                : 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
            }`}>
              {cashRegister?.status === 'open' ? 'Drawer Open' : 'Z-Report Filed'}
            </span>
          </div>
          <div className="text-xl font-serif text-warmIvory font-medium group-hover:text-champagne-300 transition-colors">
            ₹{Number(cashRegister?.expected_cash || 0).toLocaleString('en-IN')} Expected
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1 flex items-center justify-between">
            <span>Float: ₹{Number(cashRegister?.opening_cash || 0).toLocaleString('en-IN')}</span>
            <span className="text-champagne-300 flex items-center space-x-0.5">
              <span>Audit Station</span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </p>
        </div>

        {/* Bridal Leads Pulse */}
        <div 
          onClick={() => navigate('/dashboard/leads')}
          className="p-5 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 hover:border-champagne-500/40 transition-all cursor-pointer shadow-md group backdrop-blur-md"
        >
          <div className="flex items-center justify-between text-xs font-mono text-champagne-400 mb-2">
            <span className="flex items-center space-x-1.5">
              <HeartHandshake className="w-4 h-4 text-rose-400" />
              <span className="uppercase">Bridal Enquiries Pipeline</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500/10 text-rose-300 border border-rose-500/30">
              {leads.filter(l => l.stage !== 'converted' && l.stage !== 'lost').length} Active
            </span>
          </div>
          <div className="text-xl font-serif text-warmIvory font-medium group-hover:text-champagne-300 transition-colors">
            ₹{leads.filter(l => l.stage !== 'lost').reduce((s, l) => s + Number(l.estimated_budget || 0), 0).toLocaleString('en-IN')} Value
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1 flex items-center justify-between">
            <span>{leads.length} Total Enquiries</span>
            <span className="text-champagne-300 flex items-center space-x-0.5">
              <span>View Pipeline</span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </p>
        </div>

        {/* Packages & Passes Pulse */}
        <div 
          onClick={() => navigate('/dashboard/packages')}
          className="p-5 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 hover:border-champagne-500/40 transition-all cursor-pointer shadow-md group backdrop-blur-md"
        >
          <div className="flex items-center justify-between text-xs font-mono text-champagne-400 mb-2">
            <span className="flex items-center space-x-1.5">
              <Gift className="w-4 h-4 text-purple-400" />
              <span className="uppercase">Memberships & Passes</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/30">
              {clientPackages.filter(p => p.status === 'active').length} Held
            </span>
          </div>
          <div className="text-xl font-serif text-warmIvory font-medium group-hover:text-champagne-300 transition-colors">
            Prepaid Client Passes
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1 flex items-center justify-between">
            <span>Redeem at POS Checkout</span>
            <span className="text-champagne-300 flex items-center space-x-0.5">
              <span>Manage Passes</span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </p>
        </div>
      </div>

      {/* WEBSITE BOOKING REQUESTS (ALL DATES - PENDING CONFIRMATION) */}
      {pendingBookings.length > 0 && (
        <div className="bg-espresso-900/90 rounded-3xl border border-amber-500/40 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-lg text-warmIvory">
                  Website Booking Requests ({pendingBookings.length})
                </h3>
                <p className="text-[10px] font-mono text-amber-300/80">
                  Booked online from brownbybhumika.com — awaiting slot confirmation
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/dashboard/appointments')}
              className="text-xs font-mono text-champagne-400 hover:text-champagne-200 flex items-center space-x-1"
            >
              <span>Open Scheduler</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-champagne-500/10">
            {pendingBookings.map((apt) => (
              <div key={apt.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start space-x-3.5">
                  <div className="w-24 text-center py-1.5 px-2 rounded-xl bg-espresso-950 border border-amber-500/30 font-mono text-xs">
                    <span className="text-amber-300 font-semibold block">{apt.date}</span>
                    <span className="text-[10px] text-champagne-300">{apt.startTime}</span>
                  </div>

                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="text-sm font-medium text-warmIvory">{apt.clientName}</h4>
                      <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full border bg-amber-500/20 text-amber-300 border-amber-500/30">
                        Website Request
                      </span>
                      <span className="text-[10px] font-mono text-champagne-400">{apt.appointmentNumber}</span>
                    </div>
                    <p className="text-xs text-champagne-200/90 mt-0.5">
                      {(apt.serviceNames || []).join(', ')}
                    </p>
                    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[10px] font-mono text-champagne-400/80 mt-1">
                      <span>{apt.clientPhone}</span>
                      {Number(apt.totalEstimatedAmount) > 0 && (
                        <>
                          <span>•</span>
                          <span>Est: ₹{Number(apt.totalEstimatedAmount).toLocaleString('en-IN')}</span>
                        </>
                      )}
                      {apt.notes && (
                        <>
                          <span>•</span>
                          <span className="italic">"{apt.notes}"</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end md:self-center">
                  <button
                    onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-mono transition-all flex items-center space-x-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm Slot</span>
                  </button>

                  <button
                    onClick={() => triggerWhatsAppMessage({
                      phone: apt.clientPhone,
                      clientName: apt.clientName,
                      type: 'booking_confirmation',
                      details: {
                        date: apt.date,
                        time: apt.startTime,
                        services: (apt.serviceNames || []).join(', '),
                        staffName: apt.staffName
                      }
                    })}
                    title="Send WhatsApp Confirmation"
                    className="p-2 rounded-xl bg-espresso-850 hover:bg-emerald-950/40 text-champagne-400 hover:text-emerald-400 border border-champagne-500/20 hover:border-emerald-500/30 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-mono transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. TODAY'S APPOINTMENTS SCHEDULE */}
      <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-champagne-500/20 border border-champagne-500/30 flex items-center justify-center text-champagne-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg text-warmIvory">Today's Schedule</h3>
              <p className="text-[10px] font-mono text-champagne-400/80">Timeline of guests arriving at the Pune Atelier</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard/appointments')}
            className="text-xs font-mono text-champagne-400 hover:text-champagne-200 flex items-center space-x-1"
          >
            <span>View Full Calendar</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {todayAppointments.length === 0 ? (
          <div className="text-center py-10 text-champagne-400/60 font-mono text-xs">
            No bookings scheduled yet for today. Click "+ New Appointment" to add one.
          </div>
        ) : (
          <div className="divide-y divide-champagne-500/10">
            {todayAppointments.map((apt) => {
              const badge = getStatusBadge(apt.status);
              return (
                <div key={apt.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 group">
                  <div className="flex items-start space-x-3.5">
                    <div className="w-14 text-center py-1.5 px-2 rounded-xl bg-espresso-950 border border-champagne-500/20 font-mono text-xs">
                      <span className="text-champagne-300 font-semibold">{apt.startTime}</span>
                      <span className="block text-[9px] text-champagne-400/60">{apt.durationMins}m</span>
                    </div>

                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-medium text-warmIvory">{apt.clientName}</h4>
                        <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full border ${badge.color}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-champagne-300/80 mt-0.5">
                        {apt.serviceNames.join(', ')}
                      </p>
                      <div className="flex items-center space-x-3 text-[10px] font-mono text-champagne-400/70 mt-1">
                        <span>Artist: {apt.staffName}</span>
                        <span>•</span>
                        <span>Est: ₹{apt.totalEstimatedAmount.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Status and Actions */}
                  <div className="flex items-center space-x-2 self-end md:self-center">
                    {apt.status === 'pending' && (
                      <button
                        onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-mono transition-all"
                      >
                        Confirm Slot
                      </button>
                    )}

                    {apt.status === 'confirmed' && (
                      <button
                        onClick={() => updateAppointmentStatus(apt.id, 'in_chair')}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono transition-all"
                      >
                        Start Service (In-Chair)
                      </button>
                    )}

                    {apt.status === 'in_chair' && (
                      <button
                        onClick={() => navigate(`/dashboard/billing?action=pos&aptId=${apt.id}`)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-mono transition-all flex items-center space-x-1"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Proceed to Bill</span>
                      </button>
                    )}

                    {/* WhatsApp Action */}
                    <button
                      onClick={() => triggerWhatsAppMessage({
                        phone: apt.clientPhone,
                        clientName: apt.clientName,
                        type: 'reminder_2h',
                        details: { time: apt.startTime }
                      })}
                      title="Send 2h WhatsApp Reminder"
                      className="p-2 rounded-xl bg-espresso-850 hover:bg-emerald-950/40 text-champagne-400 hover:text-emerald-400 border border-champagne-500/20 hover:border-emerald-500/30 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. RECENT INVOICES & QUICK SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Recent Invoices */}
        <div className="lg:col-span-2 bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg text-warmIvory">Recent POS Invoices</h3>
            <button
              onClick={() => navigate('/dashboard/billing')}
              className="text-xs font-mono text-champagne-400 hover:text-champagne-200 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {invoices.slice(0, 3).map((inv) => (
              <div
                key={inv.id}
                className="p-3.5 rounded-2xl bg-espresso-950/70 border border-champagne-500/15 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-semibold text-champagne-200">
                      {inv.invoiceNumber}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {inv.paymentMethod}
                    </span>
                  </div>
                  <p className="text-xs text-warmIvory mt-1">{inv.clientName}</p>
                </div>

                <div className="text-right flex items-center space-x-3">
                  <div>
                    <span className="font-serif text-base text-warmIvory">
                      ₹{inv.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <p className="text-[10px] font-mono text-champagne-400/60">
                      {new Date(inv.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <button
                    onClick={() => triggerWhatsAppMessage({
                      phone: inv.clientPhone,
                      clientName: inv.clientName,
                      type: 'invoice_receipt',
                      details: {
                        invoiceNumber: inv.invoiceNumber,
                        totalAmount: inv.totalAmount,
                        paymentMethod: inv.paymentMethod.toUpperCase()
                      }
                    })}
                    title="Send / Re-send Digital Bill via WhatsApp"
                    className="p-2 rounded-xl bg-espresso-850 hover:bg-emerald-950/40 text-emerald-400 border border-champagne-500/20 hover:border-emerald-500/30 transition-all"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Quick Management Actions */}
        <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-lg text-warmIvory mb-2">Quick Atelier Actions</h3>
            <p className="text-xs text-champagne-300/70 mb-4">
              Direct shortcuts for front-desk and concierge operations.
            </p>

            <div className="space-y-2">
              <button
                onClick={() => navigate('/dashboard/appointments?action=new')}
                className="w-full text-left p-3 rounded-2xl bg-espresso-950 hover:bg-espresso-850 border border-champagne-500/20 text-xs font-mono text-champagne-200 flex items-center justify-between transition-colors"
              >
                <span>📅 Schedule Walk-in Appointment</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-champagne-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/billing?action=pos')}
                className="w-full text-left p-3 rounded-2xl bg-espresso-950 hover:bg-espresso-850 border border-champagne-500/20 text-xs font-mono text-champagne-200 flex items-center justify-between transition-colors"
              >
                <span>🧾 Create New Tax Invoice</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-champagne-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/inventory')}
                className="w-full text-left p-3 rounded-2xl bg-espresso-950 hover:bg-espresso-850 border border-champagne-500/20 text-xs font-mono text-champagne-200 flex items-center justify-between transition-colors"
              >
                <span>📦 Log Backbar Consumption</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-champagne-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/cash-register')}
                className="w-full text-left p-3 rounded-2xl bg-espresso-950 hover:bg-espresso-850 border border-champagne-500/20 text-xs font-mono text-champagne-200 flex items-center justify-between transition-colors"
              >
                <span>🏛️ File Day-End Z-Report</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-champagne-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/leads')}
                className="w-full text-left p-3 rounded-2xl bg-espresso-950 hover:bg-espresso-850 border border-champagne-500/20 text-xs font-mono text-champagne-200 flex items-center justify-between transition-colors"
              >
                <span>💍 Inbound Bridal Enquiries</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-champagne-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/reports')}
                className="w-full text-left p-3 rounded-2xl bg-espresso-950 hover:bg-espresso-850 border border-champagne-500/20 text-xs font-mono text-champagne-200 flex items-center justify-between transition-colors"
              >
                <span>📊 GSTR-1 & Commission Audits</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-champagne-400" />
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-champagne-500/20 text-[10px] font-mono text-champagne-400/60 flex items-center justify-between">
            <span>Brown by Bhumika • Pune</span>
            <span>Version 2.4 Enterprise</span>
          </div>
        </div>

      </div>

    </div>
  );
}
