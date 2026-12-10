import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Plus, 
  Calendar, 
  Scissors, 
  TrendingUp, 
  Phone, 
  Mail, 
  Clock, 
  Percent, 
  CheckCircle2, 
  AlertCircle, 
  Edit3, 
  Sparkles, 
  ShieldCheck, 
  X,
  ExternalLink,
  Eye,
  EyeOff,
  UserPlus
} from 'lucide-react';

export default function StaffPage() {
  const { staff, appointments, invoices, updateStaff, toggleStaffDuty, loadLiveSupabaseData } = useSalon();
  const { isAdmin, registerStaff } = useAuth();
  const navigate = useNavigate();

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'staff',
    roleTitle: 'Senior Stylist',
    commissionRate: 10,
    specialties: 'Hair Architecture, Styling',
    shiftStart: '10:00',
    shiftEnd: '20:00',
    bio: '',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  });

  const handleOpenEdit = (st) => {
    setSelectedStaff(st);
    setFormData({
      fullName: st.fullName,
      email: st.email,
      phone: st.phone || '',
      role: st.role,
      roleTitle: st.roleTitle,
      commissionRate: st.commissionRate,
      specialties: Array.isArray(st.specialties) ? st.specialties.join(', ') : st.specialties || '',
      shiftStart: st.shiftStart || '10:00',
      shiftEnd: st.shiftEnd || '20:00',
      bio: st.bio || '',
      avatarUrl: st.avatar
    });
    setEditModalOpen(true);
  };

  const handleSaveAdd = async (e) => {
    e.preventDefault();
    setRegisterError('');
    setRegisterSuccess('');

    if (!formData.fullName || !formData.email || !formData.password) {
      setRegisterError('Full name, email, and login password are required.');
      return;
    }
    if (formData.password.length < 6) {
      setRegisterError('Password must be at least 6 characters.');
      return;
    }

    const specs = formData.specialties.split(',').map(s => s.trim()).filter(Boolean);
    setRegisterLoading(true);

    try {
      await registerStaff({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: formData.role,
        roleTitle: formData.roleTitle,
        commissionRate: Number(formData.commissionRate),
        specialties: specs.length > 0 ? specs : ['Hair Architecture'],
        shiftStart: formData.shiftStart,
        shiftEnd: formData.shiftEnd,
        bio: formData.bio,
        avatarUrl: formData.avatarUrl
      });

      await loadLiveSupabaseData();
      setRegisterSuccess(`${formData.fullName} registered! They can now sign in with their email & password.`);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        role: 'staff',
        roleTitle: 'Senior Stylist',
        commissionRate: 10,
        specialties: 'Hair Architecture, Styling',
        shiftStart: '10:00',
        shiftEnd: '20:00',
        bio: '',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
      });
      setTimeout(() => {
        setAddModalOpen(false);
        setRegisterSuccess('');
      }, 1200);
    } catch (err) {
      setRegisterError(err.message || 'Failed to register staff member.');
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!selectedStaff) return;

    const specs = formData.specialties.split(',').map(s => s.trim()).filter(Boolean);

    await updateStaff(selectedStaff.id, {
      fullName: formData.fullName,
      phone: formData.phone,
      roleTitle: formData.roleTitle,
      commissionRate: Number(formData.commissionRate),
      specialties: specs,
      shiftStart: formData.shiftStart,
      shiftEnd: formData.shiftEnd,
      bio: formData.bio
    });

    setEditModalOpen(false);
    setSelectedStaff(null);
  };

  // Staff Performance Metrics
  const getStaffStats = (staffId) => {
    const assignedApts = appointments.filter(a => a.staffId === staffId);
    const completedApts = assignedApts.filter(a => a.status === 'completed');
    
    // Total revenue generated in invoices where staff was assigned
    const staffRevenue = invoices.filter(inv => inv.staffId === staffId)
      .reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);

    const member = staff.find(s => s.id === staffId);
    const commissionEarned = staffRevenue * (Number(member?.commissionRate || 10) / 100);

    return {
      totalAssigned: assignedApts.length,
      completed: completedApts.length,
      revenueGenerated: staffRevenue,
      commissionEarned
    };
  };

  const activeOnDutyCount = staff.filter(s => s.isActive !== false).length;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-7xl">
      
      {/* 1. TOP ROSTER HEADER & METRICS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-espresso-900/80 p-6 rounded-3xl border border-champagne-500/20 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
            <span>STUDIO ARTIST ROSTER & COMMISSION SUITE</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-warmIvory font-light">
            Staff & Master Stylist Management
          </h2>
          <p className="text-xs text-champagne-300/70 mt-1">
            Schedule artist shifts, assign clients for bookings, and track service commissions.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => { setRegisterError(''); setRegisterSuccess(''); setAddModalOpen(true); }}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/25 transition-all self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register Staff</span>
          </button>
        )}
      </div>

      {/* 2. EXECUTIVE STAFF METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Active Roster */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 block mb-1">
            Active On-Duty Today
          </span>
          <div className="text-2xl font-serif text-warmIvory flex items-center space-x-2">
            <span>{activeOnDutyCount} / {staff.length}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <p className="text-[11px] font-mono text-emerald-400/80 mt-1">
            Station floors fully staffed
          </p>
        </div>

        {/* KPI 2: Total Assigned Bookings */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 block mb-1">
            Assigned Appointments
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            {appointments.length} Total
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1">
            Across all creative directors & stylists
          </p>
        </div>

        {/* KPI 3: Total Service Billing */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300 block mb-1">
            Artist-Attributed Revenue
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            ₹{invoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0).toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] font-mono text-purple-300/70 mt-1">
            Tracked in Studio POS billing
          </p>
        </div>

        {/* KPI 4: Staff Shifts */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-amber-500/30 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 block mb-1">
            Operating Hours
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            10:00 – 20:00
          </div>
          <p className="text-[11px] font-mono text-amber-300/80 mt-1">
            Tue – Sun (Mon VIP Private Suite)
          </p>
        </div>

      </div>

      {/* 3. STAFF CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {staff.map((st) => {
          const stats = getStaffStats(st.id);
          const isOnDuty = st.isActive !== false;

          return (
            <div
              key={st.id}
              className={`p-6 rounded-3xl border transition-all shadow-xl flex flex-col justify-between ${
                isOnDuty
                  ? 'bg-espresso-900/85 border-champagne-500/25 hover:border-champagne-500/40'
                  : 'bg-espresso-950/60 border-espresso-800 opacity-75'
              }`}
            >
              <div>
                {/* Header: Photo, Name, Role & Duty Switch */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3.5">
                    <img
                      src={st.avatar}
                      alt={st.fullName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-champagne-500/40 shadow-md"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-serif text-lg text-warmIvory font-medium">
                          {st.fullName}
                        </h3>
                        <span className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-full font-bold ${
                          st.role === 'admin'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}>
                          {st.role}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-champagne-400 mt-0.5">
                        {st.roleTitle}
                      </p>
                      <div className="flex items-center space-x-3 text-[11px] font-mono text-champagne-400/80 mt-1">
                        <span className="flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-emerald-400" />
                          <span>{st.phone || '+91 98230 45678'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Duty Toggle */}
                  <div className="flex flex-col items-end">
                    <button
                      type="button"
                      onClick={() => toggleStaffDuty(st.id)}
                      className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold border transition-all ${
                        isOnDuty
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {isOnDuty ? '● On Duty' : '○ Off Duty'}
                    </button>
                    <span className="text-[9px] font-mono text-champagne-500/70 mt-1">
                      Click to toggle
                    </span>
                  </div>
                </div>

                {/* Bio Summary */}
                {st.bio && (
                  <p className="text-xs text-champagne-300/80 leading-relaxed mb-4 bg-espresso-950/60 p-3 rounded-2xl border border-champagne-500/10 italic">
                    "{st.bio}"
                  </p>
                )}

                {/* Specialties Tags */}
                <div className="mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 block mb-1.5">
                    Artist Specializations
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(st.specialties || ['Hair Architecture']).map((spec, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-mono px-2.5 py-0.5 rounded-lg bg-espresso-950 border border-champagne-500/20 text-champagne-200"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Shift Hours & Working Days */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-espresso-950/70 p-3 rounded-2xl border border-champagne-500/15 mb-4">
                  <div className="flex items-center space-x-2 text-champagne-300">
                    <Clock className="w-3.5 h-3.5 text-champagne-400" />
                    <span>Shift: {st.shiftStart || '10:00'} – {st.shiftEnd || '20:00'}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-champagne-300 justify-end">
                    <Percent className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Commission: <strong className="text-warmIvory">{st.commissionRate}%</strong></span>
                  </div>
                </div>
              </div>

              {/* Performance & Operational Actions */}
              <div className="pt-3 border-t border-champagne-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs font-mono">
                  <span className="text-[10px] text-champagne-400/80 block uppercase">Bookings Load</span>
                  <span className="text-warmIvory font-semibold">{stats.totalAssigned} sessions assigned</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => navigate(`/dashboard/appointments?staffId=${st.id}`)}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-espresso-950 hover:bg-espresso-850 text-champagne-300 border border-champagne-500/20 text-xs font-mono transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-champagne-400" />
                    <span>View Calendar</span>
                  </button>

                  {isAdmin && (
                    <button
                      onClick={() => handleOpenEdit(st)}
                      className="p-1.5 rounded-xl bg-espresso-950 hover:bg-espresso-850 text-champagne-300 border border-champagne-500/20 text-xs transition-colors"
                      title="Edit Staff Member"
                    >
                      <Edit3 className="w-4 h-4 text-champagne-400" />
                    </button>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* 4. REGISTER NEW STAFF MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-espresso-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative max-w-lg w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-champagne-500/20">
              <h3 className="font-serif text-xl text-warmIvory">Register New Staff Account</h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-full bg-espresso-800 text-champagne-300 hover:text-champagne-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {registerError && (
              <div className="mb-3 p-3 rounded-xl bg-rose-950/50 border border-rose-500/30 flex items-center space-x-2 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{registerError}</span>
              </div>
            )}

            {registerSuccess && (
              <div className="mb-3 p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/30 flex items-center space-x-2 text-emerald-300 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{registerSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveAdd} className="space-y-3.5 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-champagne-400 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Riya Kulkarni"
                    value={formData.fullName}
                    onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-champagne-400 block mb-1">Access Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  >
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-champagne-400 block mb-1">Login Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="riya@brownbybhumika.com"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-champagne-400 block mb-1">Login Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Min 6 characters"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 pr-9 py-2 text-warmIvory focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-champagne-400 hover:text-champagne-200"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-champagne-400 block mb-1">Mobile Phone</label>
                <input
                  type="tel"
                  placeholder="+91 98230 45682"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-champagne-400 block mb-1">Role Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Color Director"
                    value={formData.roleTitle}
                    onChange={(e) => setFormData(prev => ({ ...prev, roleTitle: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-champagne-400 block mb-1">Commission %</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formData.commissionRate}
                    onChange={(e) => setFormData(prev => ({ ...prev, commissionRate: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-champagne-400 block mb-1">Shift Start</label>
                  <input
                    type="time"
                    value={formData.shiftStart}
                    onChange={(e) => setFormData(prev => ({ ...prev, shiftStart: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-champagne-400 block mb-1">Shift End</label>
                  <input
                    type="time"
                    value={formData.shiftEnd}
                    onChange={(e) => setFormData(prev => ({ ...prev, shiftEnd: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-champagne-400 block mb-1">Specialties (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. French Balayage, Keratin Botox, Bridal Styling"
                  value={formData.specialties}
                  onChange={(e) => setFormData(prev => ({ ...prev, specialties: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                />
              </div>

              <div>
                <label className="text-champagne-400 block mb-1">Bio & Experience</label>
                <textarea
                  rows={2}
                  placeholder="European trained colorist with 6+ years in balayage & hair wellness..."
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl p-3 text-warmIvory focus:outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/30 text-champagne-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={registerLoading}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-bold uppercase disabled:opacity-60"
                >
                  {registerLoading ? 'Registering...' : 'Register Staff Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. EDIT STAFF MODAL */}
      {editModalOpen && selectedStaff && (
        <div className="fixed inset-0 z-50 bg-espresso-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative max-w-lg w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-champagne-500/20">
              <h3 className="font-serif text-xl text-warmIvory">Edit {selectedStaff.fullName}</h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded-full bg-espresso-800 text-champagne-300 hover:text-champagne-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-champagne-400 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-champagne-400 block mb-1">Mobile Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-champagne-400 block mb-1">Role Title</label>
                  <input
                    type="text"
                    value={formData.roleTitle}
                    onChange={(e) => setFormData(prev => ({ ...prev, roleTitle: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-champagne-400 block mb-1">Commission %</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formData.commissionRate}
                    onChange={(e) => setFormData(prev => ({ ...prev, commissionRate: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-champagne-400 block mb-1">Shift Start</label>
                  <input
                    type="time"
                    value={formData.shiftStart}
                    onChange={(e) => setFormData(prev => ({ ...prev, shiftStart: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-champagne-400 block mb-1">Shift End</label>
                  <input
                    type="time"
                    value={formData.shiftEnd}
                    onChange={(e) => setFormData(prev => ({ ...prev, shiftEnd: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-champagne-400 block mb-1">Specialties (comma separated)</label>
                <input
                  type="text"
                  value={formData.specialties}
                  onChange={(e) => setFormData(prev => ({ ...prev, specialties: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-warmIvory focus:outline-none"
                />
              </div>

              <div>
                <label className="text-champagne-400 block mb-1">Bio</label>
                <textarea
                  rows={2}
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl p-3 text-warmIvory focus:outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/30 text-champagne-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-bold uppercase"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
