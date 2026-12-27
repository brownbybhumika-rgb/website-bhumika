import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  User, 
  Phone, 
  Scissors, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  MessageSquare, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Receipt, 
  Search,
  Sparkles
} from 'lucide-react';

export default function SchedulerPage() {
  const { 
    appointments, 
    staff, 
    services, 
    clients, 
    addAppointment, 
    updateAppointmentStatus, 
    triggerWhatsAppMessage 
  } = useSalon();
  
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Selected date (YYYY-MM-DD in local timezone)
  const [selectedDate, setSelectedDate] = useState(() => new Date().toLocaleDateString('en-CA'));
  const pendingAppointments = appointments.filter(apt => apt.status === 'pending');
  const [viewMode, setViewMode] = useState('timeline'); // 'timeline' | 'staff'
  const [selectedStaffFilter, setSelectedStaffFilter] = useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');
  
  // New Appointment Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    clientName: '',
    clientPhone: '',
    staffId: staff[0]?.id || '',
    date: selectedDate,
    startTime: '11:00',
    durationMins: 60,
    serviceIds: [],
    source: 'walk_in',
    notes: ''
  });

  // Client search & service filter suggestions in modal
  const [clientSearchQuery, setClientSearchQuery] = useState('');
  const [serviceSearchQuery, setServiceSearchQuery] = useState('');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState('All');

  useEffect(() => {
    if (staff.length > 0 && !formData.staffId) {
      setFormData(prev => ({ ...prev, staffId: staff[0].id }));
    }
  }, [staff, formData.staffId]);

  // Check URL query parameter `?action=new` or `?staffId=...`
  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setModalOpen(true);
    }
    const staffParam = searchParams.get('staffId');
    if (staffParam) {
      setSelectedStaffFilter(staffParam);
      setFormData(prev => ({ ...prev, staffId: staffParam }));
    }
    if (searchParams.get('action') || staffParam) {
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const handleOpenBookingForStaff = (staffId, slotTime = '11:00') => {
    setFormData(prev => ({
      ...prev,
      staffId,
      startTime: slotTime,
      date: selectedDate
    }));
    setModalOpen(true);
  };

  // Filtered Appointments
  const filteredAppointments = appointments.filter(apt => {
    const matchesDate = apt.date === selectedDate;
    const matchesStaff = selectedStaffFilter === 'all' || apt.staffId === selectedStaffFilter;
    const matchesStatus = selectedStatusFilter === 'all' || apt.status === selectedStatusFilter;
    return matchesDate && matchesStaff && matchesStatus;
  });

  // Date Navigation
  const changeDate = (days) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // Service toggle in booking modal
  const toggleServiceInModal = (service) => {
    setFormData(prev => {
      const exists = prev.serviceIds.includes(service.id);
      let newIds = exists 
        ? prev.serviceIds.filter(id => id !== service.id) 
        : [...prev.serviceIds, service.id];
      
      // Calculate total duration
      const selectedServices = services.filter(s => newIds.includes(s.id));
      const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMins, 0) || 45;

      return {
        ...prev,
        serviceIds: newIds,
        durationMins: totalDuration
      };
    });
  };

  const handleSelectExistingClient = (client) => {
    setFormData(prev => ({
      ...prev,
      clientName: client.fullName,
      clientPhone: client.phone,
      notes: client.notes || prev.notes
    }));
    setClientSearchQuery('');
  };

  const handleCreateAppointment = (e) => {
    e.preventDefault();
    if (!formData.clientName || !formData.clientPhone) {
      alert('Please provide client name and phone number');
      return;
    }

    const selectedServiceObjs = services.filter(s => formData.serviceIds.includes(s.id));
    const serviceNames = selectedServiceObjs.map(s => s.name);
    const totalAmount = selectedServiceObjs.reduce((sum, s) => sum + s.price, 0);

    // Calculate End Time
    const [hours, minutes] = formData.startTime.split(':').map(Number);
    const endMinutesTotal = hours * 60 + minutes + Number(formData.durationMins);
    const endHour = Math.floor(endMinutesTotal / 60).toString().padStart(2, '0');
    const endMin = (endMinutesTotal % 60).toString().padStart(2, '0');
    const endTime = `${endHour}:${endMin}`;

    addAppointment({
      clientName: formData.clientName,
      clientPhone: formData.clientPhone,
      staffId: formData.staffId,
      staffName: staff.find(s => s.id === formData.staffId)?.fullName,
      date: formData.date,
      startTime: formData.startTime,
      endTime,
      durationMins: formData.durationMins,
      serviceIds: formData.serviceIds,
      serviceNames: serviceNames.length > 0 ? serviceNames : ['Custom Salon Session'],
      totalEstimatedAmount: totalAmount,
      status: 'confirmed',
      source: formData.source,
      notes: formData.notes
    });

    setModalOpen(false);
    // Reset form
    setFormData({
      clientName: '',
      clientPhone: '',
      staffId: staff[0]?.id || '',
      date: selectedDate,
      startTime: '11:00',
      durationMins: 60,
      serviceIds: [],
      source: 'walk_in',
      notes: ''
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return { label: 'Website Request', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      case 'in_chair':
        return { label: 'In-Chair', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse' };
      case 'confirmed':
        return { label: 'Confirmed', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
      case 'completed':
        return { label: 'Completed', color: 'bg-blue-500/20 text-blue-300 border-blue-500/40' };
      case 'cancelled':
        return { label: 'Cancelled', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
      default:
        return { label: status, color: 'bg-espresso-800 text-champagne-400 border-champagne-500/20' };
    }
  };

  // Working salon hours 10:00 to 20:00
  const timeSlots = [
    '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. TOP CONTROLS & DATE NAVIGATOR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-espresso-900/80 p-5 rounded-3xl border border-champagne-500/20 shadow-xl">
        {/* Date Selector */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => changeDate(-1)}
            className="p-2.5 rounded-xl bg-espresso-850 hover:bg-espresso-800 text-champagne-300 border border-champagne-500/20 transition-colors"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center space-x-2 bg-espresso-950 px-4 py-2 rounded-2xl border border-champagne-500/30">
            <CalendarIcon className="w-4 h-4 text-champagne-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-sm font-mono text-warmIvory focus:outline-none"
            />
          </div>

          <button
            onClick={() => changeDate(1)}
            className="p-2.5 rounded-xl bg-espresso-850 hover:bg-espresso-800 text-champagne-300 border border-champagne-500/20 transition-colors"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setSelectedDate(new Date().toLocaleDateString('en-CA'))}
            className="px-3 py-2 rounded-xl bg-espresso-850 hover:bg-espresso-800 text-[11px] font-mono text-champagne-400 border border-champagne-500/20 transition-colors"
          >
            Today
          </button>
        </div>

        {/* View Switcher & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-2xl bg-espresso-950 border border-champagne-500/20 text-xs font-mono">
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                viewMode === 'timeline' 
                  ? 'bg-champagne-500/20 text-champagne-200 font-semibold' 
                  : 'text-champagne-400 hover:text-champagne-200'
              }`}
            >
              Timeline View
            </button>
            <button
              onClick={() => setViewMode('staff')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                viewMode === 'staff' 
                  ? 'bg-champagne-500/20 text-champagne-200 font-semibold' 
                  : 'text-champagne-400 hover:text-champagne-200'
              }`}
            >
              By Stylist Grid
            </button>
          </div>

          {/* Stylist Filter */}
          <select
            value={selectedStaffFilter}
            onChange={(e) => setSelectedStaffFilter(e.target.value)}
            className="bg-espresso-950 border border-champagne-500/30 rounded-2xl px-3 py-2 text-xs font-mono text-champagne-200 focus:outline-none"
          >
            <option value="all">All Artists</option>
            {staff.map(st => (
              <option key={st.id} value={st.id}>{st.fullName}</option>
            ))}
          </select>

          {/* New Appointment Button */}
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
        </div>
      </div>

      {/* PENDING WEBSITE BOOKINGS QUEUE */}
      {pendingAppointments.length > 0 && (
        <div className="bg-espresso-900/90 rounded-3xl border border-amber-500/40 p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <h3 className="font-serif text-base text-warmIvory">
                Pending Website Bookings ({pendingAppointments.length})
              </h3>
            </div>
            <span className="text-[10px] font-mono text-amber-300/80 uppercase tracking-wider">
              Awaiting Studio Confirmation
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingAppointments.map((apt) => (
              <div key={apt.id} className="p-4 rounded-2xl bg-espresso-950/90 border border-amber-500/30 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-amber-300">{apt.date} • {apt.startTime}</span>
                    <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {apt.source === 'website' ? 'Website' : 'Pending'}
                    </span>
                  </div>
                  <h4 className="font-serif text-sm text-warmIvory mt-1">{apt.clientName}</h4>
                  <p className="text-[11px] font-mono text-champagne-400">{apt.clientPhone}</p>
                  <p className="text-xs text-champagne-200 mt-1.5">{(apt.serviceNames || []).join(', ')}</p>
                  {apt.notes && (
                    <p className="text-[11px] text-champagne-400/80 italic mt-1">"{apt.notes}"</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-champagne-500/10">
                  <button
                    onClick={() => setSelectedDate(apt.date)}
                    className="text-[10px] font-mono text-champagne-400 hover:text-champagne-200 underline"
                  >
                    View Date
                  </button>
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                      className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                      className="px-2 py-1 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-mono"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. MAIN SCHEDULER VIEW */}
      {viewMode === 'timeline' ? (
        /* TIMELINE VIEW */
        <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-champagne-500/15">
            <h3 className="font-serif text-lg text-warmIvory">
              Appointments for {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })}
            </h3>
            <span className="text-xs font-mono text-champagne-400">
              {filteredAppointments.length} Bookings Scheduled
            </span>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-12 h-12 rounded-2xl bg-champagne-500/10 border border-champagne-500/20 flex items-center justify-center text-champagne-400 mx-auto mb-3">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <p className="text-sm text-champagne-300 font-serif">No appointments found for this date.</p>
              <p className="text-xs text-champagne-400/60 font-mono mt-1">Click "Book Appointment" to schedule one.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAppointments.map((apt) => {
                const badge = getStatusBadge(apt.status);
                return (
                  <div
                    key={apt.id}
                    className="p-5 rounded-2xl bg-espresso-950/80 border border-champagne-500/20 hover:border-champagne-500/40 transition-all flex flex-col justify-between shadow-lg group"
                  >
                    <div>
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <span className="text-[10px] font-mono text-champagne-400 uppercase tracking-widest block">
                            {apt.appointmentNumber}
                          </span>
                          <h4 className="font-serif text-base text-warmIvory mt-0.5">
                            {apt.clientName}
                          </h4>
                        </div>
                        <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full border ${badge.color}`}>
                          {badge.label}
                        </span>
                      </div>

                      {/* Time & Stylist */}
                      <div className="space-y-1.5 py-2 border-y border-champagne-500/10 text-xs font-mono text-champagne-300/80">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-3.5 h-3.5 text-champagne-400" />
                          <span>{apt.startTime} – {apt.endTime} ({apt.durationMins} mins)</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Scissors className="w-3.5 h-3.5 text-champagne-400" />
                          <span>Stylist: <strong className="text-warmIvory">{apt.staffName}</strong></span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="w-3.5 h-3.5 text-champagne-400" />
                          <span>+{apt.clientPhone}</span>
                        </div>
                      </div>

                      {/* Services */}
                      <div className="mt-3">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-champagne-400/70 mb-1">
                          Reserved Services
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {apt.serviceNames.map((sName, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] px-2 py-0.5 rounded-lg bg-espresso-900 border border-champagne-500/20 text-champagne-200"
                            >
                              {sName}
                            </span>
                          ))}
                        </div>
                      </div>

                      {apt.notes && (
                        <p className="mt-2 text-[11px] text-champagne-400/80 italic bg-espresso-900/60 p-2 rounded-xl border border-champagne-500/10">
                          "{apt.notes}"
                        </p>
                      )}
                    </div>

                    {/* Operational Actions */}
                    <div className="mt-5 pt-3 border-t border-champagne-500/15 flex items-center justify-between gap-2">
                      <div className="text-xs font-mono">
                        <span className="text-champagne-400/70 text-[9px] block uppercase">Est. Amount</span>
                        <span className="text-sm font-semibold text-warmIvory">₹{apt.totalEstimatedAmount.toLocaleString('en-IN')}</span>
                      </div>

                      <div className="flex items-center space-x-1.5">
                        {apt.status === 'pending' && (
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono transition-colors"
                          >
                            Confirm
                          </button>
                        )}

                        {apt.status === 'confirmed' && (
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'in_chair')}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[10px] font-mono transition-colors"
                          >
                            Seat In-Chair
                          </button>
                        )}

                        {(apt.status === 'in_chair' || apt.status === 'confirmed') && (
                          <button
                            onClick={() => navigate(`/dashboard/billing?action=pos&aptId=${apt.id}`)}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono transition-colors flex items-center space-x-1"
                          >
                            <Receipt className="w-3 h-3" />
                            <span>Bill Now</span>
                          </button>
                        )}

                        {/* WhatsApp Reminder Button */}
                        <button
                          onClick={() => triggerWhatsAppMessage({
                            phone: apt.clientPhone,
                            clientName: apt.clientName,
                            type: 'reminder_2h',
                            details: { time: apt.startTime }
                          })}
                          title="Send WhatsApp Reminder"
                          className="p-1.5 rounded-xl bg-espresso-900 hover:bg-emerald-950 text-emerald-400 border border-champagne-500/20 hover:border-emerald-500/30 transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* BY STYLIST COLUMN GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {staff.map((st) => {
            const staffAppointments = appointments.filter(
              a => a.date === selectedDate && a.staffId === st.id
            );
            const isOnDuty = st.isActive !== false;

            return (
              <div
                key={st.id}
                className={`rounded-3xl border p-4 shadow-xl flex flex-col h-[700px] transition-all ${
                  isOnDuty 
                    ? 'bg-espresso-900/85 border-champagne-500/25' 
                    : 'bg-espresso-950/60 border-espresso-800 opacity-60'
                }`}
              >
                {/* Column Header */}
                <div className="p-3.5 rounded-2xl bg-espresso-950 border border-champagne-500/20 mb-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={st.avatar}
                        alt={st.fullName}
                        className="w-10 h-10 rounded-xl object-cover border border-champagne-500/30"
                      />
                      <div>
                        <h4 className="text-xs font-semibold text-warmIvory">{st.fullName}</h4>
                        <p className="text-[10px] font-mono text-champagne-400">{st.roleTitle}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenBookingForStaff(st.id)}
                      className="px-2.5 py-1 rounded-xl bg-champagne-500/20 hover:bg-champagne-500/30 text-champagne-200 border border-champagne-500/30 text-[10px] font-mono flex items-center space-x-1"
                    >
                      <Plus className="w-3 h-3 text-champagne-400" />
                      <span>Book</span>
                    </button>
                  </div>

                  {/* Specialties Pills */}
                  <div className="flex flex-wrap gap-1">
                    {(st.specialties || ['Styling']).slice(0, 2).map((spec, i) => (
                      <span key={i} className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-espresso-900 text-champagne-400 border border-champagne-500/10">
                        {spec}
                      </span>
                    ))}
                    <span className="text-[8px] font-mono text-emerald-400 ml-auto">
                      {staffAppointments.length} bookings today
                    </span>
                  </div>
                </div>

                {/* Column Schedule & Slots */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  {timeSlots.map((slotTime) => {
                    // Check if an appointment starts around this hour
                    const matchingApt = staffAppointments.find(a => a.startTime?.startsWith(slotTime.slice(0, 2)));

                    if (matchingApt) {
                      const badge = getStatusBadge(matchingApt.status);
                      return (
                        <div
                          key={matchingApt.id}
                          className="p-3 rounded-2xl bg-espresso-950 border border-champagne-500/30 shadow-md text-xs relative overflow-hidden"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-champagne-300 font-semibold text-[11px]">
                              {matchingApt.startTime} ({matchingApt.durationMins}m)
                            </span>
                            <span className={`text-[8px] font-mono uppercase px-1.5 py-0.2 rounded-full border ${badge.color}`}>
                              {badge.label}
                            </span>
                          </div>

                          <h5 className="font-serif text-warmIvory text-xs mb-0.5 font-medium">
                            {matchingApt.clientName}
                          </h5>

                          <p className="text-[10px] text-champagne-400 truncate">
                            {matchingApt.serviceNames.join(', ')}
                          </p>

                          <div className="mt-2 pt-2 border-t border-champagne-500/10 flex items-center justify-between">
                            <span className="font-mono text-[10px] text-warmIvory">
                              ₹{matchingApt.totalEstimatedAmount.toLocaleString('en-IN')}
                            </span>
                            
                            <div className="flex items-center space-x-1">
                              {matchingApt.status === 'pending' && (
                                <button
                                  onClick={() => updateAppointmentStatus(matchingApt.id, 'confirmed')}
                                  className="text-[9px] font-mono text-emerald-300 hover:underline px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30"
                                >
                                  Confirm
                                </button>
                              )}

                              {matchingApt.status === 'confirmed' && (
                                <button
                                  onClick={() => updateAppointmentStatus(matchingApt.id, 'in_chair')}
                                  className="text-[9px] font-mono text-amber-300 hover:underline px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20"
                                >
                                  Seat →
                                </button>
                              )}

                              {(matchingApt.status === 'in_chair' || matchingApt.status === 'confirmed') && (
                                <button
                                  onClick={() => navigate(`/dashboard/billing?action=pos&aptId=${matchingApt.id}`)}
                                  className="text-[9px] font-mono text-emerald-300 hover:underline px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20"
                                >
                                  Bill →
                                </button>
                              )}

                              <button
                                onClick={() => triggerWhatsAppMessage({
                                  phone: matchingApt.clientPhone,
                                  clientName: matchingApt.clientName,
                                  type: 'reminder_2h',
                                  details: { time: matchingApt.startTime }
                                })}
                                className="p-1 rounded bg-espresso-900 text-emerald-400 hover:text-emerald-300 border border-champagne-500/20"
                                title="WhatsApp Reminder"
                              >
                                <MessageSquare className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Open Available Slot
                    return (
                      <div
                        key={slotTime}
                        onClick={() => handleOpenBookingForStaff(st.id, slotTime)}
                        className="p-2 rounded-xl border border-dashed border-champagne-500/15 hover:border-champagne-500/40 bg-espresso-950/40 hover:bg-espresso-900/60 cursor-pointer transition-all flex items-center justify-between text-[10px] font-mono text-champagne-500 hover:text-champagne-300 group"
                      >
                        <span className="font-semibold">{slotTime}</span>
                        <span className="group-hover:text-champagne-200 flex items-center space-x-1">
                          <Plus className="w-2.5 h-2.5" />
                          <span>Assign Guest</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. NEW APPOINTMENT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-espresso-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="relative max-w-2xl w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl my-8">
            
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400">
                  Concierge Desk
                </span>
                <h3 className="font-serif text-2xl text-warmIvory">Schedule Appointment</h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full bg-espresso-800 text-champagne-300 hover:text-champagne-100 border border-champagne-500/20"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-4">
              
              {/* Client Auto-Search or New Guest */}
              <div className="bg-espresso-950/80 p-4 rounded-2xl border border-champagne-500/20 space-y-3">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-400">
                  Guest Contact Details
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Guest Full Name *"
                      value={formData.clientName}
                      onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                      className="w-full bg-espresso-900 border border-champagne-500/30 rounded-xl px-3.5 py-2.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400"
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      required
                      placeholder="Phone (e.g. 9823112233) *"
                      value={formData.clientPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, clientPhone: e.target.value }))}
                      className="w-full bg-espresso-900 border border-champagne-500/30 rounded-xl px-3.5 py-2.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 font-mono"
                    />
                  </div>
                </div>

                {/* Quick Client Search Suggestion */}
                <div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-champagne-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Or search registered salon clients..."
                      value={clientSearchQuery}
                      onChange={(e) => setClientSearchQuery(e.target.value)}
                      className="w-full bg-espresso-900/60 border border-champagne-500/20 rounded-xl pl-9 pr-3 py-1.5 text-xs text-champagne-200 placeholder-champagne-600 focus:outline-none"
                    />
                  </div>

                  {clientSearchQuery && (
                    <div className="mt-1 max-h-32 overflow-y-auto rounded-xl bg-espresso-900 border border-champagne-500/20 p-1 divide-y divide-champagne-500/10">
                      {clients
                        .filter(c => c.fullName.toLowerCase().includes(clientSearchQuery.toLowerCase()) || c.phone.includes(clientSearchQuery))
                        .map(c => (
                          <div
                            key={c.id}
                            onClick={() => handleSelectExistingClient(c)}
                            className="p-2 hover:bg-espresso-800 rounded-lg cursor-pointer flex items-center justify-between text-xs"
                          >
                            <span className="text-warmIvory">{c.fullName}</span>
                            <span className="text-champagne-400 font-mono text-[10px]">{c.phone}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Date, Time & Stylist */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-400 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-champagne-100 font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-400 mb-1">
                    Time Slot
                  </label>
                  <select
                    value={formData.startTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-champagne-100 font-mono focus:outline-none"
                  >
                    {timeSlots.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-400 mb-1">
                    Duration (Mins)
                  </label>
                  <input
                    type="number"
                    value={formData.durationMins}
                    onChange={(e) => setFormData(prev => ({ ...prev, durationMins: Number(e.target.value) }))}
                    className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-champagne-100 font-mono focus:outline-none"
                  />
                </div>
              </div>

              {/* Visual Staff / Artist Selector */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-400 mb-2">
                  Assign Stylist / Master Artist *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {staff.map(st => {
                    const isSelected = formData.staffId === st.id;
                    const isOnDuty = st.isActive !== false;
                    return (
                      <div
                        key={st.id}
                        onClick={() => setFormData(prev => ({ ...prev, staffId: st.id }))}
                        className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-champagne-500/25 border-champagne-400 text-warmIvory shadow-lg ring-1 ring-champagne-500'
                            : 'bg-espresso-950/80 border-champagne-500/15 text-champagne-300 hover:bg-espresso-850'
                        } ${!isOnDuty ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-center space-x-2 mb-2">
                          <img
                            src={st.avatar}
                            alt={st.fullName}
                            className="w-8 h-8 rounded-xl object-cover border border-champagne-500/30"
                          />
                          <div className="overflow-hidden">
                            <h5 className="text-xs font-semibold truncate text-warmIvory">{st.fullName}</h5>
                            <span className="text-[9px] font-mono text-champagne-400 truncate block">{st.roleTitle}</span>
                          </div>
                        </div>

                        <div className="text-[9px] font-mono text-champagne-400/80 border-t border-champagne-500/10 pt-1.5 flex items-center justify-between">
                          <span>{st.shiftStart || '10:00'}–{st.shiftEnd || '20:00'}</span>
                          <span className={isSelected ? 'text-amber-400 font-bold' : 'text-champagne-500'}>
                            {isSelected ? '✓ Assigned' : 'Select'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Service Selector */}
              <div>
                <div className="flex items-center justify-between mb-2 gap-2">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-400">
                    Select Services from Rate Card
                  </label>
                  {formData.serviceIds.length > 0 && (
                    <span className="text-[10px] font-mono text-emerald-300">
                      {formData.serviceIds.length} selected • ₹{services
                        .filter(s => formData.serviceIds.includes(s.id))
                        .reduce((sum, s) => sum + Number(s.price || 0), 0)
                        .toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                {/* Search & Category Filter */}
                <div className="flex flex-col sm:flex-row gap-2 mb-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-champagne-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search service (e.g. Haircut, Balayage, Hydra)..."
                      value={serviceSearchQuery}
                      onChange={(e) => setServiceSearchQuery(e.target.value)}
                      className="w-full bg-espresso-950 border border-champagne-500/25 rounded-xl pl-8 pr-3 py-1.5 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400"
                    />
                  </div>
                  <select
                    value={serviceCategoryFilter}
                    onChange={(e) => setServiceCategoryFilter(e.target.value)}
                    className="bg-espresso-950 border border-champagne-500/25 rounded-xl px-3 py-1.5 text-xs font-mono text-champagne-200 focus:outline-none"
                  >
                    <option value="All">All Categories ({services.length})</option>
                    {[...new Set(services.map(s => s.category).filter(Boolean))].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="max-h-48 overflow-y-auto rounded-2xl bg-espresso-950 border border-champagne-500/20 p-2 space-y-1.5">
                  {services
                    .filter(srv => {
                      const matchesCat = serviceCategoryFilter === 'All' || srv.category === serviceCategoryFilter;
                      const q = serviceSearchQuery.trim().toLowerCase();
                      const matchesSearch = !q || srv.name?.toLowerCase().includes(q) || srv.category?.toLowerCase().includes(q);
                      return matchesCat && matchesSearch;
                    })
                    .map(srv => {
                    const isSelected = formData.serviceIds.includes(srv.id);
                    return (
                      <div
                        key={srv.id}
                        onClick={() => toggleServiceInModal(srv)}
                        className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition-colors ${
                          isSelected
                            ? 'bg-champagne-500/20 border-champagne-500 text-champagne-100'
                            : 'bg-espresso-900/60 border-champagne-500/10 text-champagne-300 hover:bg-espresso-850'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            readOnly
                            className="rounded border-champagne-500/40 text-amber-500"
                          />
                          <div>
                            <span className="text-xs font-medium block">{srv.name}</span>
                            <span className="text-[10px] font-mono text-champagne-400/70">{srv.category} • {srv.durationMins || 45} mins</span>
                          </div>
                        </div>

                        <span className="font-mono text-xs font-semibold text-warmIvory">
                          ₹{Number(srv.price || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                  {services.length === 0 && (
                    <p className="text-center py-4 text-xs font-mono text-champagne-400/70">
                      No rate card services loaded yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-400 mb-1">
                  Atelier Notes / Formulas
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Balayage caramel tones, Olaplex required, tea preference..."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl p-3 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none"
                />
              </div>

              {/* Submit */}
              <div className="pt-3 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-champagne-500/30 text-champagne-300 hover:bg-espresso-800 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/25 transition-all"
                >
                  Confirm & Send WhatsApp
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
