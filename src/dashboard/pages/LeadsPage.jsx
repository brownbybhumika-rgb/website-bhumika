import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { leadService } from '../services/leadService';
import { 
  HeartHandshake, 
  Search, 
  Plus, 
  Send, 
  Phone, 
  Mail, 
  Calendar, 
  DollarSign, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  User, 
  ChevronRight, 
  Filter, 
  Trash2, 
  Tag, 
  MessageSquare,
  ArrowRight
} from 'lucide-react';

const STAGES = [
  { key: 'new', label: 'New Inquiry', color: 'border-blue-500/40 text-blue-300 bg-blue-500/10' },
  { key: 'contacted', label: 'Consultation Scheduled', color: 'border-amber-500/40 text-amber-300 bg-amber-500/10' },
  { key: 'trial_booked', label: 'Hair & Makeup Trial', color: 'border-purple-500/40 text-purple-300 bg-purple-500/10' },
  { key: 'converted', label: 'Converted to Booking', color: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10' },
  { key: 'lost', label: 'Lost / Closed', color: 'border-zinc-500/40 text-zinc-400 bg-zinc-500/10' }
];

export default function LeadsPage() {
  const { leads, staff, createLead, updateLeadStage, deleteLead, addAppointment, triggerWhatsAppMessage } = useSalon();
  
  const [activeStageFilter, setActiveStageFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Lead Form State
  const [form, setForm] = useState({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    serviceInterest: 'Grand Destination Bridal Makeover & Hair Architecture',
    eventDate: '',
    estimatedBudget: 45000,
    source: 'Instagram DM',
    assignedStaffName: 'Bhumika Chawla',
    nextFollowupDate: '',
    notes: ''
  });

  const filteredLeads = leads.filter(l => {
    const matchesFilter = activeStageFilter === 'all' || l.stage === activeStageFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      (l.client_name && l.client_name.toLowerCase().includes(q)) ||
      (l.client_phone && l.client_phone.includes(q)) ||
      (l.service_interest && l.service_interest.toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!form.clientName || !form.clientPhone) return;
    setIsSubmitting(true);
    try {
      await createLead({
        clientName: form.clientName,
        clientPhone: form.clientPhone,
        clientEmail: form.clientEmail,
        serviceInterest: form.serviceInterest,
        eventDate: form.eventDate,
        estimatedBudget: form.estimatedBudget,
        source: form.source,
        stage: 'new',
        assignedStaffName: form.assignedStaffName,
        nextFollowupDate: form.nextFollowupDate,
        notes: form.notes
      });
      setShowCreateModal(false);
      setForm({
        clientName: '',
        clientPhone: '',
        clientEmail: '',
        serviceInterest: 'Grand Destination Bridal Makeover & Hair Architecture',
        eventDate: '',
        estimatedBudget: 45000,
        source: 'Instagram DM',
        assignedStaffName: 'Bhumika Chawla',
        nextFollowupDate: '',
        notes: ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppTrigger = (lead, templateType) => {
    const text = leadService.formatWhatsAppPrompt(lead, templateType);
    const cleanPhone = lead.client_phone ? lead.client_phone.replace(/[^0-9]/g, '') : '';
    const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encoded}`, '_blank');
  };

  const handleConvertToAppointment = async (lead) => {
    try {
      await addAppointment({
        clientName: lead.client_name,
        clientPhone: lead.client_phone,
        serviceNames: [lead.service_interest],
        totalEstimatedAmount: lead.estimated_budget,
        notes: `Converted from Lead ${lead.lead_number}. Event Date: ${lead.event_date || 'TBD'}`,
        source: 'lead_conversion'
      });
      await updateLeadStage(lead.id, 'converted');
    } catch (err) {
      console.error(err);
    }
  };

  // Pipeline Metrics
  const totalPipelineValue = leads
    .filter(l => l.stage !== 'lost')
    .reduce((sum, l) => sum + Number(l.estimated_budget || 0), 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-champagne-500/10">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase bg-champagne-500/10 text-champagne-300 border border-champagne-500/20">
              Dingg Enterprise Feature
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
              Pipeline Value: ₹{totalPipelineValue.toLocaleString('en-IN')}
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-serif text-warmIvory tracking-wide">
            Inbound Enquiries & Bridal Leads Pipeline
          </h1>
          <p className="text-xs lg:text-sm text-champagne-300/70 mt-1">
            Manage high-ticket wedding inquiries, bridal hair trials, follow-up timelines, and instant bespoke WhatsApp proposals.
          </p>
        </div>

        {/* TOP ACTIONS */}
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase flex items-center space-x-2 shadow-lg shadow-amber-900/20 transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Bridal / High-Ticket Lead</span>
        </button>
      </div>

      {/* PIPELINE STAGE SUMMARY CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {STAGES.map((stg) => {
          const count = leads.filter(l => l.stage === stg.key).length;
          const stageTotal = leads
            .filter(l => l.stage === stg.key)
            .reduce((sum, l) => sum + Number(l.estimated_budget || 0), 0);

          return (
            <button
              key={stg.key}
              onClick={() => setActiveStageFilter(activeStageFilter === stg.key ? 'all' : stg.key)}
              className={`p-4 rounded-xl border text-left transition-all ${
                activeStageFilter === stg.key
                  ? 'bg-espresso-850 border-champagne-400 shadow-lg ring-1 ring-champagne-400/50'
                  : 'bg-espresso-900/50 border-champagne-500/10 hover:border-champagne-500/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${stg.color}`}>
                  {stg.label}
                </span>
                <span className="text-xs font-mono font-bold text-warmIvory">{count}</span>
              </div>
              <div className="mt-3 text-sm font-serif text-warmIvory font-medium">
                ₹{stageTotal.toLocaleString('en-IN')}
              </div>
            </button>
          );
        })}
      </div>

      {/* SEARCH & FILTERS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-champagne-400 font-mono">Viewing:</span>
          <span className="text-xs font-serif text-warmIvory font-bold capitalize">
            {activeStageFilter === 'all' ? 'All Leads' : activeStageFilter.replace('_', ' ')} ({filteredLeads.length})
          </span>
          {activeStageFilter !== 'all' && (
            <button
              onClick={() => setActiveStageFilter('all')}
              className="text-[11px] font-mono text-champagne-400 hover:text-warmIvory underline ml-2"
            >
              Clear Filter
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-champagne-500/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search bride or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-espresso-900/80 border border-champagne-500/20 rounded-xl text-xs text-warmIvory placeholder-champagne-500/50 focus:outline-none focus:border-champagne-400"
          />
        </div>
      </div>

      {/* LEADS LIST / CARDS */}
      {filteredLeads.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-espresso-900/40 border border-champagne-500/10">
          <HeartHandshake className="w-12 h-12 text-champagne-500/30 mx-auto mb-3" />
          <h3 className="font-serif text-lg text-warmIvory">No Enquiries Found</h3>
          <p className="text-xs text-champagne-400/60 mt-1 max-w-sm mx-auto">
            Log wedding inquiries, party hair styling leads, or hair color transformations to track conversions.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-champagne-500/20 border border-champagne-500/30 text-champagne-200 text-xs font-mono"
          >
            + Create New Lead
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredLeads.map((lead) => {
            const currentStageObj = STAGES.find(s => s.key === lead.stage) || STAGES[0];

            return (
              <div
                key={lead.id}
                className="p-6 rounded-2xl bg-espresso-900/60 border border-champagne-500/20 hover:border-champagne-500/40 transition-all shadow-xl backdrop-blur-md flex flex-col justify-between"
              >
                <div>
                  {/* Lead ID & Stage Tag */}
                  <div className="flex items-center justify-between pb-3 border-b border-champagne-500/10">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs text-champagne-400 font-bold">{lead.lead_number}</span>
                      <span className="text-[10px] font-mono text-champagne-500">via {lead.source}</span>
                    </div>

                    {/* Stage selector dropdown */}
                    <select
                      value={lead.stage}
                      onChange={(e) => updateLeadStage(lead.id, e.target.value)}
                      className={`text-[11px] font-mono px-2.5 py-1 rounded-full border focus:outline-none ${currentStageObj.color}`}
                    >
                      {STAGES.map(s => (
                        <option key={s.key} value={s.key} className="bg-espresso-950 text-warmIvory">
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Bride / Client Info */}
                  <div className="mt-4">
                    <h3 className="font-serif text-lg text-warmIvory font-medium">
                      {lead.client_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-champagne-300">
                      <a href={`tel:${lead.client_phone}`} className="flex items-center space-x-1 hover:text-champagne-200">
                        <Phone className="w-3.5 h-3.5 text-champagne-400" />
                        <span>{lead.client_phone}</span>
                      </a>
                      {lead.client_email && (
                        <span className="flex items-center space-x-1 text-champagne-400/80">
                          <Mail className="w-3.5 h-3.5 text-champagne-500" />
                          <span>{lead.client_email}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Service & Budget Details */}
                  <div className="mt-4 p-3.5 rounded-xl bg-espresso-950/60 border border-champagne-500/10 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-champagne-400 font-mono">Service Requirement:</span>
                      <span className="font-medium text-warmIvory text-right max-w-xs truncate">{lead.service_interest}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-champagne-400 font-mono">Estimated Value:</span>
                      <span className="font-serif text-amber-300 font-bold text-sm">
                        ₹{Number(lead.estimated_budget || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    {lead.event_date && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-champagne-400 font-mono">Event / Wedding Date:</span>
                        <span className="text-champagne-200 font-mono">
                          {new Date(lead.event_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-champagne-500/10">
                      <span className="text-champagne-400 font-mono">Artist In-Charge:</span>
                      <span className="text-warmIvory font-mono text-[11px]">{lead.assigned_staff_name || 'Bhumika Chawla'}</span>
                    </div>
                  </div>

                  {lead.notes && (
                    <p className="mt-3 text-xs text-champagne-300/80 italic line-clamp-2">
                      "{lead.notes}"
                    </p>
                  )}
                </div>

                {/* BOTTOM 1-CLICK WHATSAPP & CONVERT ACTIONS */}
                <div className="mt-5 pt-3 border-t border-champagne-500/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleWhatsAppTrigger(lead, 'consultation')}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono flex items-center space-x-1"
                      title="Send WhatsApp Consultation Invitation"
                    >
                      <Send className="w-3 h-3 text-emerald-400" />
                      <span>Consultation</span>
                    </button>
                    <button
                      onClick={() => handleWhatsAppTrigger(lead, 'quote')}
                      className="px-2.5 py-1.5 rounded-lg bg-champagne-500/10 hover:bg-champagne-500/20 text-champagne-200 border border-champagne-500/20 text-[11px] font-mono flex items-center space-x-1"
                      title="Send Tailored Bridal Proposal"
                    >
                      <DollarSign className="w-3 h-3 text-champagne-400" />
                      <span>Proposal Quote</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    {lead.stage !== 'converted' && (
                      <button
                        onClick={() => handleConvertToAppointment(lead)}
                        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-champagne-500 text-espresso-950 font-serif font-bold text-[11px] flex items-center space-x-1 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Book Sitting</span>
                      </button>
                    )}
                    <button
                      onClick={() => deleteLead(lead.id)}
                      className="p-1.5 text-champagne-500/50 hover:text-rose-400 transition-colors"
                      title="Delete Lead"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE LEAD MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-espresso-900 border border-champagne-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-champagne-500/10">
              <div className="flex items-center space-x-2.5">
                <HeartHandshake className="w-5 h-5 text-champagne-400" />
                <h3 className="font-serif text-lg text-warmIvory">Capture Inbound Bridal / Salon Enquiry</h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-champagne-400 hover:text-warmIvory">✕</button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Bride / Client Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Natasha Poonawalla"
                    value={form.clientName}
                    onChange={(e) => setForm(prev => ({ ...prev, clientName: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">WhatsApp Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9823012345"
                    value={form.clientPhone}
                    onChange={(e) => setForm(prev => ({ ...prev, clientPhone: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Service Requirement</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grand Destination Bridal Makeover & Hair Architecture"
                  value={form.serviceInterest}
                  onChange={(e) => setForm(prev => ({ ...prev, serviceInterest: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Estimated Budget (₹)</label>
                  <input
                    type="number"
                    step="500"
                    value={form.estimatedBudget}
                    onChange={(e) => setForm(prev => ({ ...prev, estimatedBudget: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Event / Wedding Date</label>
                  <input
                    type="date"
                    value={form.eventDate}
                    onChange={(e) => setForm(prev => ({ ...prev, eventDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs font-mono text-warmIvory focus:outline-none focus:border-champagne-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Lead Source</label>
                  <select
                    value={form.source}
                    onChange={(e) => setForm(prev => ({ ...prev, source: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                  >
                    <option value="Instagram DM">Instagram DM</option>
                    <option value="WhatsApp Inquiry">WhatsApp Inquiry</option>
                    <option value="Walk-in">Walk-in Atelier</option>
                    <option value="Website Form">Website Form</option>
                    <option value="Client Referral">Client Referral</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Assigned Artist</label>
                  <select
                    value={form.assignedStaffName}
                    onChange={(e) => setForm(prev => ({ ...prev, assignedStaffName: e.target.value }))}
                    className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                  >
                    {staff.map(s => (
                      <option key={s.id} value={s.fullName}>{s.fullName} ({s.roleTitle})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-champagne-400 uppercase tracking-wider mb-1">Enquiry Notes / Venue / Details</label>
                <textarea
                  rows="2"
                  placeholder="e.g. Sangeet at Oxford Golf Resort. 3 bridal changes needed."
                  value={form.notes}
                  onChange={(e) => setForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 bg-espresso-950 border border-champagne-500/20 rounded-xl text-xs text-warmIvory focus:outline-none focus:border-champagne-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/20 text-xs text-champagne-300 hover:text-warmIvory"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-champagne-500 hover:from-amber-500 hover:to-champagne-400 text-espresso-950 font-serif font-bold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  {isSubmitting ? 'Saving...' : 'Add to Pipeline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
