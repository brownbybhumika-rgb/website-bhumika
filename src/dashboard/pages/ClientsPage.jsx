import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { 
  Users, 
  Search, 
  Phone, 
  Mail, 
  Tag, 
  MessageSquare, 
  Plus, 
  Calendar, 
  TrendingUp, 
  Heart,
  X
} from 'lucide-react';

export default function ClientsPage() {
  const { clients, findOrCreateClient, triggerWhatsAppMessage, updateClient } = useSalon();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');

  // Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    gender: 'female',
    notes: '',
    tags: 'New Guest'
  });

  // Extract all unique tags
  const allTags = ['All', ...new Set(clients.flatMap(c => c.tags || []))];

  const filteredClients = clients.filter(c => {
    const matchesSearch = c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.phone.includes(searchQuery) ||
                          (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTag = selectedTag === 'All' || c.tags?.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone) return;

    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);

    findOrCreateClient(formData.fullName, formData.phone, {
      email: formData.email,
      gender: formData.gender,
      notes: formData.notes,
      tags: tagsArray
    });

    setAddModalOpen(false);
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      gender: 'female',
      notes: '',
      tags: 'New Guest'
    });
  };

  const handleDirectWhatsApp = (client) => {
    triggerWhatsAppMessage({
      phone: client.phone,
      clientName: client.fullName,
      type: 'custom_broadcast',
      details: {
        messageTemplate: `Hello ${client.fullName}! ✨ Greetings from Brown by Bhumika Studio, Goodluck Chowk Pune. How can our salon concierge assist you today?`
      }
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. TOP HEADER & CLIENT METRICS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-espresso-900/80 p-5 rounded-3xl border border-champagne-500/20 shadow-xl">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400">
            Client Relations Directory
          </span>
          <h2 className="font-serif text-2xl text-warmIvory">Studio Guest 360° Directory</h2>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-champagne-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Client</span>
        </button>
      </div>

      {/* 2. SEARCH & TAG FILTER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-espresso-900/80 p-4 rounded-3xl border border-champagne-500/20 shadow-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-champagne-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, phone or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-espresso-950 border border-champagne-500/30 rounded-2xl pl-10 pr-4 py-2 text-xs text-champagne-100 placeholder-champagne-600 focus:outline-none"
          />
        </div>

        {/* Tag Filters */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs font-mono">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                selectedTag === tag
                  ? 'bg-champagne-500/25 text-champagne-200 border border-champagne-500/40 font-semibold'
                  : 'bg-espresso-950 text-champagne-400 hover:text-champagne-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* 3. CLIENTS CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClients.map(client => (
          <div
            key={client.id}
            className="p-5 rounded-2xl bg-espresso-900/80 border border-champagne-500/20 hover:border-champagne-500/40 transition-all flex flex-col justify-between shadow-lg group"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-serif text-lg text-warmIvory group-hover:text-champagne-300 transition-colors">
                    {client.fullName}
                  </h3>
                  <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 mt-0.5">
                    <Phone className="w-3.5 h-3.5" />
                    <span>+{client.phone}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDirectWhatsApp(client)}
                  title="Direct WhatsApp Chat"
                  className="p-2 rounded-xl bg-emerald-950/40 hover:bg-emerald-900 text-emerald-400 border border-emerald-500/30 transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>

              {client.email && (
                <div className="flex items-center space-x-1.5 text-xs text-champagne-400/80 font-mono mb-2">
                  <Mail className="w-3 h-3" />
                  <span>{client.email}</span>
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 my-3">
                {client.tags?.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] font-mono px-2 py-0.5 rounded-lg bg-espresso-950 border border-champagne-500/20 text-champagne-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {client.notes && (
                <div className="bg-espresso-950/70 p-2.5 rounded-xl border border-champagne-500/10 text-xs text-champagne-300/80 italic mt-2">
                  "{client.notes}"
                </div>
              )}
            </div>

            {/* Metrics & Dingg Loyalty Footer */}
            <div className="mt-4 pt-3 border-t border-champagne-500/15 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/20">
                  {client.membershipTier || 'Classic Club'}
                </span>
                <span className="text-amber-300 font-bold text-[11px] flex items-center space-x-1">
                  <span>⭐ {client.loyaltyPoints || 150} Pts</span>
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-champagne-500/10">
                <div>
                  <span className="text-champagne-400/70 text-[9px] block uppercase">Visits</span>
                  <span className="text-warmIvory font-semibold">{client.totalVisits || 1} times</span>
                </div>
                <div className="text-right">
                  <span className="text-champagne-400/70 text-[9px] block uppercase">Lifetime Spend</span>
                  <span className="text-champagne-200 font-serif text-sm font-semibold">
                    ₹{Number(client.totalSpend || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. ADD NEW CLIENT MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-md w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-serif text-xl text-warmIvory mb-4">Register New Salon Client</h3>
            <form onSubmit={handleCreateClient} className="space-y-3">
              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Radhika Apte"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">WhatsApp Mobile Phone *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9823112233"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="radhika@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. VIP, Balayage Lover, FC Road Local"
                  value={formData.tags}
                  onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl px-3 py-2 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-champagne-400 block mb-1">Allergies / Formula Notes</label>
                <textarea
                  rows={2}
                  placeholder="Allergies, coffee preference, past hair treatment history..."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full bg-espresso-950 border border-champagne-500/30 rounded-xl p-3 text-xs text-warmIvory focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-champagne-500/30 text-champagne-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 font-semibold text-xs font-mono uppercase"
                >
                  Save Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
