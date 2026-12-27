import React, { useState, useEffect, useRef, useId } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { supabase, isSupabaseConfigured } from '../dashboard/services/supabaseClient';
import { X, Calendar, Clock, User, Phone, MessageSquare, Sparkles, CheckCircle2, MessageCircle, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const getTodayLocal = () => new Date().toLocaleDateString('en-CA');

const inferGenderFromService = (serviceName, categoryName) => {
  const combined = `${serviceName || ''} ${categoryName || ''}`.toLowerCase();
  if (/\b(male|men|men's|beard|shaving|moustache|barber|grooming)\b/.test(combined)) {
    return 'male';
  }
  return 'female';
};

export default function BookingModal({ isOpen, onClose, preselectedService, preselectedCategory }) {
  const { business, bookingServices, bookingServicesByGender } = STUDIO_CONFIG;
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  const headingId = useId();
  const nameId = useId();
  const phoneId = useId();
  const femaleRadioId = useId();
  const maleRadioId = useId();
  const serviceId = useId();
  const dateId = useId();
  const timeId = useId();
  const notesId = useId();
  const errorId = useId();

  const todayLocal = getTodayLocal();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    gender: 'female',
    service: '',
    date: todayLocal,
    time: '11:00 AM',
    notes: '',
    website: '' // honeypot
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const availableServices =
    bookingServicesByGender?.[formData.gender] || bookingServices;

  useEffect(() => {
    const initialGender = inferGenderFromService(preselectedService, preselectedCategory);
    const listForGender = bookingServicesByGender?.[initialGender] || bookingServices;

    setFormData((prev) => ({
      ...prev,
      gender: initialGender,
      service: preselectedService || listForGender[0] || 'Female Haircut (Creative Director Bhumika) - ₹1,500',
      date: prev.date || getTodayLocal()
    }));
    setSubmitted(false);
    setBookingResult(null);
    setErrorMsg('');
  }, [preselectedService, preselectedCategory, isOpen, bookingServices, bookingServicesByGender]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleDialogPointerDown = (e) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const r = dialog.getBoundingClientRect();
    pressedOutsideRef.current =
      e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const handleDialogPointerUp = (e) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const r = dialog.getBoundingClientRect();
    const releasedOutside =
      e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (pressedOutsideRef.current && releasedOutside) {
      onClose();
    }
    pressedOutsideRef.current = false;
  };

  const handleGenderChange = (nextGender) => {
    const nextList = bookingServicesByGender?.[nextGender] || bookingServices;
    setFormData((prev) => ({
      ...prev,
      gender: nextGender,
      service: nextList.includes(prev.service) ? prev.service : (nextList[0] || '')
    }));
    if (errorMsg) setErrorMsg('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = formData.name.trim();
    const phoneDigits = formData.phone.replace(/[^0-9]/g, '');

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      nameInputRef.current?.focus();
      return;
    }

    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      setErrorMsg('Please enter a valid 10-digit WhatsApp / mobile number.');
      phoneInputRef.current?.focus();
      return;
    }

    if (formData.website) {
      setSubmitted(true);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(`Online booking is temporarily unavailable. Please call ${business.contact.phone}.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const formattedNotes = [
        `Category: ${formData.gender === 'male' ? 'Male' : 'Female'}`,
        formData.notes.trim()
      ]
        .filter(Boolean)
        .join(' • ');

      const { data, error } = await supabase.rpc('create_website_booking', {
        p_client_name: trimmedName,
        p_client_phone: formData.phone.trim(),
        p_service_name: formData.service,
        p_preferred_date: formData.date || getTodayLocal(),
        p_preferred_time: formData.time,
        p_notes: formattedNotes
      });

      if (error) {
        throw error;
      }

      setBookingResult(data);
      setSubmitted(true);

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#C6A477', '#F4EEE5', '#38251E']
        });
      } catch (_) {}
    } catch (err) {
      setErrorMsg(err?.message || `Could not save your booking right now. Please try again or call ${business.contact.phone}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const optionalWaUrl = `https://wa.me/${business.contact.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hello Brown by Bhumika, I just submitted booking ${bookingResult?.appointmentNumber || ''} (${formData.gender}) for ${formData.service} on ${bookingResult?.date || formData.date || 'my preferred date'} at ${bookingResult?.startTime || formData.time}.`
  )}`;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={headingId}
      onClose={onClose}
      onPointerDown={handleDialogPointerDown}
      onPointerUp={handleDialogPointerUp}
      className="bg-transparent p-0 m-auto max-w-xl w-[calc(100%-2rem)] sm:w-full rounded-3xl border-0 overflow-visible text-champagne-100"
    >
      <div className="relative w-full glass-panel-gold rounded-3xl p-6 sm:p-8 border border-champagne-500/40 shadow-2xl max-h-[90dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2.5 rounded-full glass-panel text-champagne-300 hover:text-champagne-100 border border-champagne-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-400"
          aria-label="Close Booking Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            {/* Header */}
            <div className="mb-6 pr-10">
              <div className="flex items-center space-x-2 text-champagne-400 font-mono text-[10px] uppercase tracking-[0.3em] mb-1">
                <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
                <span>PUNE CONCIERGE DESK</span>
              </div>
              <h2 id={headingId} className="font-serif text-2xl sm:text-3xl text-warmIvory font-light">
                Book an Appointment
              </h2>
              <p className="text-xs sm:text-sm text-champagne-200/80 font-light mt-1">
                Brown by Bhumika • Goodluck Chowk, Deccan Gymkhana, Pune
              </p>
            </div>

            {errorMsg && (
              <div
                id={errorId}
                role="alert"
                aria-live="polite"
                className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs font-mono flex items-start space-x-2"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Honeypot */}
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="sr-only"
              />

              {/* Full Name */}
              <div>
                <label htmlFor={nameId} className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70 pointer-events-none" />
                  <input
                    ref={nameInputRef}
                    id={nameId}
                    type="text"
                    name="name"
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    enterKeyHint="next"
                    autoFocus
                    value={formData.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errorMsg && formData.name.trim().length < 2)}
                    aria-describedby={errorMsg ? errorId : undefined}
                    placeholder="e.g. Radhika Deshmukh"
                    className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl glass-panel text-base sm:text-sm text-champagne-100 placeholder-champagne-400/40 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Contact Phone */}
              <div>
                <label htmlFor={phoneId} className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Phone Number (WhatsApp) *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70 pointer-events-none" />
                  <input
                    ref={phoneInputRef}
                    id={phoneId}
                    type="tel"
                    name="phone"
                    required
                    maxLength={30}
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    value={formData.phone}
                    onChange={handleChange}
                    aria-invalid={Boolean(errorMsg && formData.phone.replace(/[^0-9]/g, '').length < 8)}
                    aria-describedby={errorMsg ? errorId : undefined}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl glass-panel text-base sm:text-sm text-champagne-100 placeholder-champagne-400/40 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Gender Selection (Filters Service List) */}
              <fieldset>
                <legend className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Service Category *
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    htmlFor={femaleRadioId}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border font-mono text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer transition-all ${
                      formData.gender === 'female'
                        ? 'bg-champagne-500/20 border-champagne-400 text-warmIvory shadow-sm shadow-champagne-500/20'
                        : 'glass-panel border-champagne-500/25 text-champagne-300/80 hover:border-champagne-500/50'
                    }`}
                  >
                    <input
                      id={femaleRadioId}
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={() => handleGenderChange('female')}
                      className="accent-champagne-400 w-4 h-4"
                    />
                    <span>Female</span>
                  </label>

                  <label
                    htmlFor={maleRadioId}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border font-mono text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer transition-all ${
                      formData.gender === 'male'
                        ? 'bg-champagne-500/20 border-champagne-400 text-warmIvory shadow-sm shadow-champagne-500/20'
                        : 'glass-panel border-champagne-500/25 text-champagne-300/80 hover:border-champagne-500/50'
                    }`}
                  >
                    <input
                      id={maleRadioId}
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={() => handleGenderChange('male')}
                      className="accent-champagne-400 w-4 h-4"
                    />
                    <span>Male</span>
                  </label>
                </div>
              </fieldset>

              {/* Service Selection */}
              <div>
                <label htmlFor={serviceId} className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Selected Service ({formData.gender === 'male' ? 'Men' : 'Ladies'})
                </label>
                <select
                  id={serviceId}
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl glass-panel text-base sm:text-sm text-champagne-100 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-400 transition-colors bg-espresso-950"
                >
                  {formData.service && !availableServices.includes(formData.service) && (
                    <option value={formData.service}>{formData.service}</option>
                  )}
                  {availableServices.map((srv, idx) => (
                    <option key={idx} value={srv}>{srv}</option>
                  ))}
                </select>
              </div>

              {/* Date & Time Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor={dateId} className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                    Preferred Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70 pointer-events-none" />
                    <input
                      id={dateId}
                      type="date"
                      name="date"
                      min={todayLocal}
                      value={formData.date}
                      onChange={handleChange}
                      className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl glass-panel text-base sm:text-sm text-champagne-100 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-400 transition-colors bg-espresso-950"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor={timeId} className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                    Preferred Time Slot
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-500/70 pointer-events-none" />
                    <select
                      id={timeId}
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl glass-panel text-base sm:text-sm text-champagne-100 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-400 transition-colors bg-espresso-950"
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
                <label htmlFor={notesId} className="block text-[11px] font-mono uppercase tracking-wider text-champagne-300 mb-1.5">
                  Special Notes / Bridal Event Details
                </label>
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-champagne-500/70 pointer-events-none" />
                  <textarea
                    id={notesId}
                    name="notes"
                    rows={2}
                    maxLength={1000}
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Mention event dates, previous hair color, or specific styling preferences..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-panel text-base sm:text-sm text-champagne-100 placeholder-champagne-400/40 border border-champagne-500/30 focus:outline-none focus:border-champagne-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-champagne-400 transition-colors"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] py-3.5 rounded-full text-xs font-mono uppercase tracking-[0.2em] bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all shadow-lg shadow-champagne-500/25 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{isSubmitting ? 'Confirming Request...' : 'Confirm Booking Request'}</span>
                </button>
                <p className="text-[10px] text-center text-champagne-400/80 font-mono mt-2.5">
                  Your request goes straight to our Pune studio desk for instant slot confirmation.
                </p>
              </div>
            </form>
          </div>
        ) : (
          /* Confirmation Feedback State */
          <div className="text-center py-8 space-y-5" role="status" aria-live="polite">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/40">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>

            <div className="space-y-2">
              <h2 id={headingId} className="font-serif text-2xl sm:text-3xl text-warmIvory">
                Booking Request Received
              </h2>
              <p className="text-sm text-champagne-200/90 font-light max-w-md mx-auto leading-relaxed">
                Thank you, <strong className="text-champagne-100">{formData.name}</strong>. Your request for <strong className="text-champagne-300">{formData.service}</strong> has been saved with our Pune studio desk.
              </p>
            </div>

            <div className="glass-panel p-4 rounded-2xl max-w-sm mx-auto text-xs text-champagne-300 font-mono space-y-1.5 border border-champagne-500/20 text-left">
              {bookingResult?.appointmentNumber && (
                <p><span className="text-champagne-500">Booking Ref:</span> <strong className="text-warmIvory">{bookingResult.appointmentNumber}</strong></p>
              )}
              <p><span className="text-champagne-500">Category:</span> {formData.gender === 'male' ? 'Male' : 'Female'}</p>
              <p><span className="text-champagne-500">Service:</span> {formData.service}</p>
              <p><span className="text-champagne-500">Date:</span> {bookingResult?.date || formData.date}</p>
              <p><span className="text-champagne-500">Time:</span> {bookingResult?.startTime || formData.time}</p>
              <p><span className="text-champagne-500">Status:</span> <span className="text-amber-300">Pending Studio Confirmation</span></p>
              <p><span className="text-champagne-500">Studio:</span> Goodluck Chowk, FC Road, Pune</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto min-h-[48px] px-7 py-2.5 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all"
              >
                Done
              </button>
              <a
                href={optionalWaUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-wider border border-champagne-500/30 text-champagne-300 hover:bg-espresso-800/80 transition-all inline-flex items-center justify-center space-x-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Chat on WhatsApp (Optional)</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
