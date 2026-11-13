import React, { useState, useEffect } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { X, Calendar, Clock, User, Phone, MessageSquare, Sparkles, CheckCircle2, MessageCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BookingModal({ isOpen, onClose, preselectedService, preselectedCategory }) {
  const { business, bookingServices } = STUDIO_CONFIG;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    service: '',
    date: '',
    time: '11:00 AM',
    notes: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (preselectedService) {
      setFormData(prev => ({ ...prev, service: preselectedService }));
    } else {
      setFormData(prev => ({ ...prev, service: bookingServices[0] || 'Female Haircut (Creative Director Bhumika) - ₹1,500' }));
    }
    setSubmitted(false);
    setErrorMsg('');
  }, [preselectedService, isOpen, bookingServices]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setErrorMsg('Please enter your name and contact phone number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    // Trigger subtle golden celebration confetti
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#C6A477', '#F4EEE5', '#38251E']
      });
    } catch (_) {}

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);

      // Construct WhatsApp message
      const text = encodeURIComponent(
        `*New Appointment Enquiry - Brown by Bhumika*\n\n` +
        `• *Client Name:* ${formData.name}\n` +
        `• *Phone:* ${formData.phone}\n` +
        `• *Service:* ${formData.service}\n` +
        `• *Preferred Date:* ${formData.date || 'Flexible'}\n` +
        `• *Preferred Time:* ${formData.time}\n` +
        `• *Notes:* ${formData.notes || 'None'}\n\n` +
        `Location: Goodluck Chowk, FC Road, Pune`
      );

      const waUrl = `https://wa.me/${business.contact.whatsapp.replace(/[^0-9]/g, '')}?text=${text}`;
      
      // Open WhatsApp in new tab after showing confirmation
      setTimeout(() => {
        window.open(waUrl, '_blank');
      }, 1000);
    }, 700);
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-espresso-950/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative max-w-xl w-full glass-panel-gold rounded-3xl p-6 sm:p-8 border border-champagne-500/40 shadow-2xl my-8 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full glass-panel text-champagne-300 hover:text-champagne-100 border border-champagne-500/30"
          aria-label="Close Booking Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center space-x-2 text-champagne-400 font-mono text-[10px] uppercase tracking-[0.3em] mb-1">
                <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
                <span>PUNE CONCIERGE DESK</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-warmIvory font-light">
                Request an Appointment
              </h3>
              <p className="text-xs sm:text-sm text-champagne-200/80 font-light mt-1">
                Brown by Bhumika • Goodluck Chowk, Deccan Gymkhana, Pune
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs font-mono">
                {errorMsg}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70" />
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Radhika Deshmukh"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-panel text-sm text-champagne-100 placeholder-champagne-400/40 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Phone Number (WhatsApp) *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70" />
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-panel text-sm text-champagne-100 placeholder-champagne-400/40 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Service Selection */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Selected Service / Experience
                </label>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl glass-panel text-sm text-champagne-100 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 transition-colors bg-espresso-950"
                >
                  {/* If preselected service is not in list, render it first */}
                  {formData.service && !bookingServices.includes(formData.service) && (
                    <option value={formData.service}>{formData.service}</option>
                  )}
                  {bookingServices.map((srv, idx) => (
                    <option key={idx} value={srv}>{srv}</option>
                  ))}
                </select>
              </div>

              {/* Date & Time Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                    Preferred Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70" />
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-panel text-sm text-champagne-100 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 transition-colors bg-espresso-950"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                    Preferred Time Slot
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70" />
                    <select
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-panel text-sm text-champagne-100 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 transition-colors bg-espresso-950"
                    >
                      <option value="10:30 AM">10:30 AM (Morning Slot)</option>
                      <option value="12:00 PM">12:00 PM (Noon Slot)</option>
                      <option value="02:30 PM">02:30 PM (Afternoon Slot)</option>
                      <option value="04:30 PM">04:30 PM (Evening Slot)</option>
                      <option value="06:30 PM">06:30 PM (Pre-Closing Slot)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Message / Special Notes */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Special Notes / Bridal Event Details
                </label>
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3 w-4 h-4 text-champagne-500/70" />
                  <textarea
                    name="notes"
                    rows="2"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Mention event dates, previous hair color, or specific styling preferences..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-panel text-sm text-champagne-100 placeholder-champagne-400/40 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-full text-xs font-mono uppercase tracking-[0.2em] bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all shadow-lg shadow-champagne-500/25 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{isSubmitting ? "Dispatching..." : "Send Booking Enquiry"}</span>
                </button>
                <p className="text-[10px] text-center text-champagne-400/80 font-mono mt-2.5">
                  Submitting directly connects to our concierge via WhatsApp with your structured enquiry.
                </p>
              </div>

            </form>
          </div>
        ) : (
          /* Confirmation Feedback State */
          <div className="text-center py-8 space-y-5">
            <div className="w-16 h-16 rounded-full bg-champagne-500/20 text-champagne-400 mx-auto flex items-center justify-center border border-champagne-500/40">
              <CheckCircle2 className="w-8 h-8 text-champagne-400" />
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-2xl sm:text-3xl text-warmIvory">
                Enquiry Dispatched
              </h3>
              <p className="text-sm text-champagne-200/90 font-light max-w-md mx-auto leading-relaxed">
                Thank you, <strong className="text-champagne-100">{formData.name}</strong>. Your enquiry for <strong className="text-champagne-300">{formData.service}</strong> has been transferred to our WhatsApp concierge.
              </p>
            </div>

            <div className="glass-panel p-4 rounded-2xl max-w-sm mx-auto text-xs text-champagne-300 font-mono space-y-1 border border-champagne-500/20 text-left">
              <p><span className="text-champagne-500">Service:</span> {formData.service}</p>
              <p><span className="text-champagne-500">Date:</span> {formData.date || 'To be coordinated'}</p>
              <p><span className="text-champagne-500">Time:</span> {formData.time}</p>
              <p><span className="text-champagne-500">Studio:</span> Goodluck Chowk, FC Road, Pune</p>
            </div>

            <p className="text-xs text-champagne-400 font-light">
              We look forward to welcoming you to Brown by Bhumika.
            </p>

            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all"
            >
              Close Window
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
