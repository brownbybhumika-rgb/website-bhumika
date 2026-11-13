import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { 
  X, 
  Send, 
  Copy, 
  Check, 
  Phone, 
  MessageCircle, 
  Sparkles, 
  ExternalLink 
} from 'lucide-react';

export default function WhatsAppActionModal() {
  const { whatsAppModalData, setWhatsAppModalData, logWhatsAppSent } = useSalon();
  const [copied, setCopied] = useState(false);
  const [editableMessage, setEditableMessage] = useState(whatsAppModalData?.message || '');

  if (!whatsAppModalData) return null;

  const currentMsg = editableMessage || whatsAppModalData.message;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentMsg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunchWhatsApp = () => {
    const cleanPhone = whatsAppModalData.phone.replace(/[^0-9]/g, '');
    const encoded = encodeURIComponent(currentMsg);
    const waUrl = `https://wa.me/${cleanPhone}?text=${encoded}`;

    // Open WhatsApp
    window.open(waUrl, '_blank');

    // Log to CRM
    logWhatsAppSent({
      phone: whatsAppModalData.phone,
      clientName: whatsAppModalData.clientName,
      type: whatsAppModalData.type,
      message: currentMsg,
      invoiceNumber: whatsAppModalData.invoiceNumber
    });

    // Close Modal
    setWhatsAppModalData(null);
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'booking_confirmation':
        return { label: 'Booking Confirmation', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
      case 'invoice_receipt':
        return { label: 'Digital Bill & Review Request', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
      case 'reminder_2h':
        return { label: '2-Hour Session Reminder', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };
      default:
        return { label: 'Marketing Broadcast', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' };
    }
  };

  const badge = getTypeBadge(whatsAppModalData.type);

  return (
    <div className="fixed inset-0 z-50 bg-espresso-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="relative max-w-lg w-full bg-espresso-900 border border-champagne-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden">
        {/* Accent Top Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-champagne-400 to-amber-500" />

        {/* Close Button */}
        <button
          onClick={() => setWhatsAppModalData(null)}
          className="absolute top-5 right-5 p-2 rounded-full bg-espresso-800 text-champagne-300 hover:text-champagne-100 border border-champagne-500/20 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-md">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border ${badge.color}`}>
                {badge.label}
              </span>
            </div>
            <h3 className="font-serif text-lg text-warmIvory mt-0.5">
              WhatsApp Concierge Dispatch
            </h3>
          </div>
        </div>

        {/* Recipient Card */}
        <div className="bg-espresso-950/80 rounded-2xl p-3.5 border border-champagne-500/20 mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-champagne-400 font-mono uppercase tracking-wider">Client Recipient</p>
            <p className="text-sm font-medium text-warmIvory">{whatsAppModalData.clientName}</p>
          </div>
          <div className="flex items-center space-x-1.5 text-xs font-mono text-emerald-400 bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-500/20">
            <Phone className="w-3.5 h-3.5" />
            <span>+{whatsAppModalData.phone}</span>
          </div>
        </div>

        {/* Message Editor / Preview */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs text-champagne-300/80 font-mono uppercase tracking-wider flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-champagne-400" />
              <span>Message Preview (Editable)</span>
            </label>
            <button
              onClick={handleCopy}
              className="text-xs font-mono text-champagne-400 hover:text-champagne-200 flex items-center space-x-1 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
          <textarea
            rows={8}
            value={currentMsg}
            onChange={(e) => setEditableMessage(e.target.value)}
            className="w-full bg-espresso-950 border border-champagne-500/30 rounded-2xl p-4 text-xs font-sans text-champagne-100 placeholder-champagne-600 focus:outline-none focus:border-champagne-400 leading-relaxed resize-none shadow-inner"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setWhatsAppModalData(null)}
            className="flex-1 px-4 py-3 rounded-xl border border-champagne-500/30 text-champagne-300 hover:bg-espresso-800 text-xs font-mono uppercase tracking-widest transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleLaunchWhatsApp}
            className="flex-2 flex-grow inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-espresso-950 font-semibold text-xs font-mono uppercase tracking-wider hover:brightness-110 shadow-lg shadow-emerald-500/25 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Open & Send via WhatsApp</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </button>
        </div>
      </div>
    </div>
  );
}
