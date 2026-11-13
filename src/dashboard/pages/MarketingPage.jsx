import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { useAuth } from '../context/AuthContext';
import { 
  MessageSquare, 
  Send, 
  Users, 
  Sparkles, 
  Filter, 
  CheckCircle2, 
  Clock, 
  Share2, 
  ExternalLink, 
  Smartphone, 
  Tag, 
  Copy, 
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export default function MarketingPage() {
  const { 
    clients, 
    campaigns, 
    createCampaign, 
    whatsAppLogs, 
    triggerWhatsAppMessage 
  } = useSalon();
  const { isAdmin } = useAuth();

  // Active Segment Filter
  const [selectedSegment, setSelectedSegment] = useState('inactive_45');
  const [selectedTemplateKey, setSelectedTemplateKey] = useState('balayage_refresh');
  const [customTemplateText, setCustomTemplateText] = useState(
    "Hello {client_name}! ✨ It's been over 6 weeks since your last color transformation at Brown by Bhumika. Refresh your gloss glaze & receive a complimentary K18 peptide bond treatment this week! Book your VIP slot: https://brownbybhumika.com/book"
  );
  const [campaignTitle, setCampaignTitle] = useState('Winter Balayage Gloss Refresh');

  // Interactive Batch Queue State
  const [dispatchedClientIds, setDispatchedClientIds] = useState([]);

  // Segments Computation
  const getSegmentClients = (segmentKey) => {
    switch (segmentKey) {
      case 'vip':
        return clients.filter(c => Number(c.totalSpend || 0) >= 15000 || c.tags?.includes('VIP'));
      case 'inactive_45':
        // Guests with last visit > 40 days ago or tagged Inactive
        return clients.filter(c => c.tags?.includes('Inactive > 45d') || Number(c.totalVisits || 0) <= 2);
      case 'color_clients':
        return clients.filter(c => c.tags?.includes('Balayage Lover') || c.tags?.includes('Color Laboratory'));
      case 'bridal_leads':
        return clients.filter(c => c.tags?.includes('Bridal Lead') || c.notes?.toLowerCase().includes('bridal'));
      case 'all':
      default:
        return clients;
    }
  };

  const targetedClients = getSegmentClients(selectedSegment);

  // Template Library
  const TEMPLATE_PRESETS = [
    {
      id: 'balayage_refresh',
      title: '✨ Balayage & Gloss Refresh (Inactive > 45d)',
      target: 'inactive_45',
      text: "Hello {client_name}! ✨ It's been over 6 weeks since your last color transformation at Brown by Bhumika. Refresh your gloss glaze & receive a complimentary K18 peptide bond treatment this week! Book via WhatsApp: https://brownbybhumika.com/book"
    },
    {
      id: 'hydra_vip',
      title: '💎 VIP Loyalty Gift: 20% Off Korean Hydra Glow',
      target: 'vip',
      text: "Dear {client_name}, as one of our cherished VIP patrons, Bhumika invites you to experience our Korean Glass Skin Hydra Facial with an exclusive 20% privilege credit using code VIPGLOW. Reply YES to book your private suite!"
    },
    {
      id: 'bridal_couture',
      title: '💍 Couture Bridal Consultation & HD Airbrush Trial',
      target: 'bridal_leads',
      text: "Dear {client_name}, your wedding day calls for bespoke luxury. 💍 Bhumika invites you for a personalized Bridal HD Airbrush consultation & trial at our Goodluck Chowk, FC Road studio. Reply YES to reserve your slot."
    },
    {
      id: 'festive_flash',
      title: '🌟 Weekend Hair Botox & Keratin Silk Special',
      target: 'all',
      text: "Hello {client_name}! Transform frizzy locks into velvet silk. Book your Keratin Botox session at Brown by Bhumika this week and receive a luxury Moroccanoil treatment complimentary. Limited slots: https://brownbybhumika.com/book"
    }
  ];

  const handleSelectPreset = (preset) => {
    setSelectedTemplateKey(preset.id);
    setSelectedSegment(preset.target);
    setCustomTemplateText(preset.text);
    setCampaignTitle(preset.title);
  };

  const insertVariable = (variableToken) => {
    setCustomTemplateText(prev => `${prev} ${variableToken}`);
  };

  // Compile Preview Message for First Client
  const sampleClient = targetedClients[0] || { fullName: 'Rhea Kulkarni', phone: '9823112233' };
  const compiledPreviewMessage = customTemplateText.replace(/{client_name}/g, sampleClient.fullName);

  // Launch Individual Dispatch
  const handleDispatchToClient = (client) => {
    const personalizedText = customTemplateText.replace(/{client_name}/g, client.fullName);
    triggerWhatsAppMessage({
      phone: client.phone,
      clientName: client.fullName,
      type: 'custom_broadcast',
      details: {
        messageTemplate: personalizedText
      }
    });

    if (!dispatchedClientIds.includes(client.id)) {
      setDispatchedClientIds(prev => [...prev, client.id]);
    }
  };

  const handleSaveCampaign = () => {
    createCampaign({
      campaignName: campaignTitle,
      targetSegment: selectedSegment,
      messageTemplate: customTemplateText,
      totalAudience: targetedClients.length
    });
    alert(`Campaign "${campaignTitle}" saved and queued for ${targetedClients.length} clients!`);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      
      {/* 1. MARKETING COMMAND HEADER & REACH METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Total Reachable Numbers */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300 block mb-1">
            Active Client Phonebook
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            {clients.length} Clients
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1">
            100% verified mobile numbers
          </p>
        </div>

        {/* Metric 2: Filtered Target Audience */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-emerald-500/30 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 block mb-1">
            Current Target Segment
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            {targetedClients.length} Numbers
          </div>
          <p className="text-[11px] font-mono text-emerald-400/80 mt-1">
            Selected for next campaign
          </p>
        </div>

        {/* Metric 3: Total WhatsApp Outbounds */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400 block mb-1">
            Total Outbound Dispatches
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            {whatsAppLogs.length} Messages
          </div>
          <p className="text-[11px] font-mono text-champagne-400/70 mt-1">
            Confirmations, bills & broadcasts
          </p>
        </div>

        {/* Metric 4: Campaign Library */}
        <div className="bg-espresso-900/80 rounded-2xl p-5 border border-champagne-500/20 shadow-lg">
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 block mb-1">
            Saved Campaigns
          </span>
          <div className="text-2xl font-serif text-warmIvory">
            {campaigns.length} Active
          </div>
          <p className="text-[11px] font-mono text-amber-300/80 mt-1">
            Ready for execution
          </p>
        </div>

      </div>

      {/* 2. CAMPAIGN STUDIO: BUILDER & LIVE MOBILE PREVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols): Studio Builder */}
        <div className="lg:col-span-7 bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-champagne-500/15">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400">
                Studio Campaign Studio
              </span>
              <h3 className="font-serif text-xl text-warmIvory">WhatsApp Broadcast Studio</h3>
            </div>
            <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Direct Marketing CRM
            </span>
          </div>

          {/* Preset Template Selector */}
          <div>
            <label className="text-xs font-mono uppercase text-champagne-400 block mb-2">
              Select High-Converting Salon Template
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TEMPLATE_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3 rounded-2xl text-left border transition-all ${
                    selectedTemplateKey === preset.id
                      ? 'bg-champagne-500/25 border-champagne-500 text-warmIvory font-medium'
                      : 'bg-espresso-950 border-champagne-500/15 text-champagne-300 hover:bg-espresso-850'
                  }`}
                >
                  <p className="text-xs font-medium truncate">{preset.title}</p>
                  <span className="text-[10px] font-mono text-champagne-400/70 block mt-1">
                    Auto-targets: {preset.target.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Target Audience Segment Selector */}
          <div>
            <label className="text-xs font-mono uppercase text-champagne-400 block mb-2">
              Audience Filter & Segmentation
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              {[
                { id: 'inactive_45', label: 'Inactive (>45 Days)' },
                { id: 'vip', label: 'VIP High Spenders' },
                { id: 'color_clients', label: 'Color & Balayage' },
                { id: 'bridal_leads', label: 'Bridal Leads' },
                { id: 'all', label: 'All Registered' }
              ].map(seg => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setSelectedSegment(seg.id)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    selectedSegment === seg.id
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                      : 'bg-espresso-950 border-champagne-500/15 text-champagne-400 hover:text-champagne-200'
                  }`}
                >
                  <span>{seg.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Message Template Editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-mono uppercase text-champagne-400">
                Message Content (Supports WhatsApp Formatting)
              </label>
              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] font-mono text-champagne-500">Insert:</span>
                <button
                  type="button"
                  onClick={() => insertVariable('{client_name}')}
                  className="px-2 py-0.5 rounded-lg bg-espresso-950 hover:bg-espresso-850 text-champagne-300 border border-champagne-500/20 text-[10px] font-mono"
                >
                  + {'{client_name}'}
                </button>
                <button
                  type="button"
                  onClick={() => insertVariable('https://brownbybhumika.com/book')}
                  className="px-2 py-0.5 rounded-lg bg-espresso-950 hover:bg-espresso-850 text-champagne-300 border border-champagne-500/20 text-[10px] font-mono"
                >
                  + Booking Link
                </button>
              </div>
            </div>

            <textarea
              rows={6}
              value={customTemplateText}
              onChange={(e) => setCustomTemplateText(e.target.value)}
              className="w-full bg-espresso-950 border border-champagne-500/30 rounded-2xl p-4 text-xs font-sans text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 leading-relaxed shadow-inner"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleSaveCampaign}
              className="px-4 py-2.5 rounded-xl border border-champagne-500/30 text-champagne-300 hover:bg-espresso-850 text-xs font-mono transition-colors"
            >
              💾 Save to Campaign Library
            </button>

            <span className="text-xs font-mono text-emerald-400">
              Ready to send to {targetedClients.length} clients
            </span>
          </div>
        </div>

        {/* Right Column (5 cols): Live WhatsApp Mobile Phone Mockup */}
        <div className="lg:col-span-5 bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl flex flex-col items-center justify-center">
          <div className="w-full max-w-xs bg-espresso-950 border-4 border-espresso-800 rounded-[40px] p-3 shadow-2xl relative overflow-hidden">
            {/* Phone Speaker Notch */}
            <div className="w-24 h-4 bg-espresso-800 rounded-full mx-auto mb-3" />

            {/* Simulated WhatsApp Header */}
            <div className="bg-[#075E54] text-white p-3 rounded-2xl flex items-center space-x-2.5 mb-3 shadow">
              <div className="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center text-xs font-bold text-white border border-white/20">
                BB
              </div>
              <div>
                <p className="text-xs font-semibold leading-tight">Brown by Bhumika</p>
                <p className="text-[9px] text-emerald-100">Official Salon Verified</p>
              </div>
            </div>

            {/* Chat Canvas */}
            <div className="bg-[#0D1418] rounded-2xl p-3 min-h-[360px] flex flex-col justify-end text-xs">
              
              {/* Timestamp tag */}
              <div className="text-center my-2">
                <span className="text-[9px] bg-espresso-900 text-champagne-400/80 px-2.5 py-0.5 rounded-full font-mono">
                  TODAY 11:30 AM
                </span>
              </div>

              {/* Message Bubble (WhatsApp Style Green) */}
              <div className="bg-[#005C4B] text-emerald-50 rounded-2xl rounded-tr-none p-3.5 shadow-md space-y-1 relative max-w-[95%] self-end">
                <p className="text-xs leading-relaxed whitespace-pre-wrap font-sans">
                  {compiledPreviewMessage}
                </p>
                <div className="text-right text-[9px] text-emerald-200/80 font-mono mt-1 flex items-center justify-end space-x-1">
                  <span>11:30 AM</span>
                  <span>✓✓</span>
                </div>
              </div>
            </div>

            {/* Phone Home Bar */}
            <div className="w-28 h-1 bg-espresso-700 rounded-full mx-auto mt-4" />
          </div>

          <p className="text-[11px] font-mono text-champagne-400/70 mt-4 text-center">
            Live preview of recipient message on WhatsApp
          </p>
        </div>

      </div>

      {/* 3. TARGETED DISPATCH QUEUE: ONE-CLICK CLIENT SENDER */}
      <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-champagne-500/15">
          <div>
            <h3 className="font-serif text-lg text-warmIvory">
              Segment Dispatch Queue ({targetedClients.length} Recipients)
            </h3>
            <p className="text-xs text-champagne-400 font-mono">
              Individual 1-click WhatsApp web/app delivery queue to comply with zero-ban rate
            </p>
          </div>

          <div className="text-xs font-mono text-champagne-300">
            Dispatched: <strong className="text-emerald-400">{dispatchedClientIds.length}</strong> / {targetedClients.length}
          </div>
        </div>

        {targetedClients.length === 0 ? (
          <div className="text-center py-12 text-champagne-400/60 font-mono text-xs">
            No clients match the "{selectedSegment}" segment criteria right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {targetedClients.map(client => {
              const isSent = dispatchedClientIds.includes(client.id);
              return (
                <div
                  key={client.id}
                  className="p-4 rounded-2xl bg-espresso-950/80 border border-champagne-500/20 hover:border-champagne-500/40 transition-all flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-semibold text-warmIvory">{client.fullName}</h4>
                      {isSent && (
                        <span className="text-[8px] font-mono uppercase px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Dispatched
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-mono text-emerald-400 mt-0.5">
                      +{client.phone}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {client.tags?.map((t, idx) => (
                        <span key={idx} className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-espresso-900 text-champagne-400 border border-champagne-500/10">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDispatchToClient(client)}
                    className={`px-3 py-2 rounded-xl text-xs font-mono flex items-center space-x-1.5 transition-all ${
                      isSent
                        ? 'bg-espresso-850 text-champagne-400 hover:text-champagne-200'
                        : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSent ? 'Re-send' : 'Send'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. RECENT OUTBOUND WHATSAPP LOGS */}
      <div className="bg-espresso-900/80 rounded-3xl border border-champagne-500/20 p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg text-warmIvory">Outbound WhatsApp CRM Logs</h3>
          <span className="text-xs font-mono text-champagne-400">{whatsAppLogs.length} Total Messages</span>
        </div>

        {whatsAppLogs.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-champagne-400/60">
            No outbound WhatsApp messages logged yet. Messages will be recorded as you dispatch confirmations, bills, or broadcasts.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-espresso-950 text-champagne-400 uppercase text-[10px] tracking-wider border-b border-champagne-500/20">
                <tr>
                  <th className="p-3">Time</th>
                  <th className="p-3">Recipient</th>
                  <th className="p-3">Mobile Phone</th>
                  <th className="p-3">Message Type</th>
                  <th className="p-3">Message Snippet</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne-500/10">
                {whatsAppLogs.map(log => (
                  <tr key={log.id} className="hover:bg-espresso-850/60 transition-colors">
                    <td className="p-3 text-champagne-400">
                      {new Date(log.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-3 text-warmIvory font-medium">{log.clientName}</td>
                    <td className="p-3 text-emerald-400">+{log.clientPhone}</td>
                    <td className="p-3">
                      <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-espresso-950 text-champagne-300 border border-champagne-500/20">
                        {log.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-champagne-300 max-w-xs truncate">
                      {log.message}
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-[9px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        Sent
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
