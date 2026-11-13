import React, { useState, useEffect } from 'react';
import { X, GraduationCap, Download, CheckCircle, Sparkles, BookOpen, Clock, Award } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SALON_DATA } from '../data/salonData';

export default function AcademyModal({ isOpen, onClose, preselectedCourse }) {
  const [course, setCourse] = useState(preselectedCourse || 'Master Diploma in Professional Cosmetology');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [batchType, setBatchType] = useState('Full-Time (Weekday)');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedCourse) {
      setCourse(preselectedCourse);
    }
  }, [preselectedCourse]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        colors: ['#DEBA6F', '#C89B3C', '#FFFFFF']
      });
    } catch (err) {}
  };

  const handleDownloadSyllabus = () => {
    // Generate text blob for syllabus download
    const syllabusContent = `
BHŪMIKA INTERNATIONAL ACADEMY OF COSMETOLOGY & BRIDAL ARTISTRY
Accredited by CIDESCO & Media and Entertainment Skills Council (MESC)
========================================================================

PROGRAM: ${course}
DURATION: 6 Months / 8 Weeks Intensive
VANITY KIT: Included (Valued at ₹45,000)

CURRICULUM HIGHLIGHTS:
1. Trichology, Scalp Biology & Hair Texture Diagnostic
2. French Shears Ergonomics & European Layering Systems
3. Advanced Colorimetry: Balayage, Babylights, Color Correction Formulas
4. HD Airbrush Bridal Makeup for 4K / 8K Camera Ready Waterproofing
5. Regional Indian Bridal Styling (Rajwada, South Temple, Contemporary Minimalist)
6. Salon Operations, Pricing Architecture & Social Media Brand Building

For admissions inquiry:
Admissions Dean: admissions@bhumikabeauty.com
WhatsApp: +91 98765 43210
Website: www.bhumikabeauty.com
========================================================================
    `;

    const blob = new Blob([syllabusContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bhumika_Academy_${course.replace(/\s+/g, '_')}_Syllabus.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-noir-900 border border-gold-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-noir-800 border border-gold-500/30 flex items-center justify-center text-slate-300 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <div>
            <div className="flex items-center space-x-2 text-gold-400 text-xs font-mono uppercase tracking-wider mb-1">
              <GraduationCap className="w-4 h-4" />
              <span>International Academy Admissions</span>
            </div>
            
            <h3 className="text-2xl font-display font-bold text-white">
              Apply for Next Batch
            </h3>
            
            <p className="text-xs text-champagne-300/70 mt-1 mb-6">
              Small batches of 10 students for maximum personalized attention and live model practice.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-1">
                  Selected Course:
                </label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full bg-noir-800 border border-gold-500/30 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400"
                >
                  <option value="Master Diploma in Professional Cosmetology">
                    Master Diploma in Professional Cosmetology (6 Mos)
                  </option>
                  <option value="Advanced Bridal & Celebrity Makeup Artistry">
                    Advanced Bridal & Celebrity Makeup Artistry (8 Wks)
                  </option>
                  <option value="International Hair Cutting & Color Specialist">
                    International Hair Cutting & Color Specialist (6 Wks)
                  </option>
                  <option value="Master Nail Extension & 3D Nail Artistry">
                    Master Nail Extension & 3D Nail Artistry (3 Wks)
                  </option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-1">
                    Your Name:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-noir-800 border border-gold-500/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-1">
                    Phone / WhatsApp:
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-noir-800 border border-gold-500/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-1">
                    Your City / State:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai, Pune, Delhi..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-noir-800 border border-gold-500/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-1">
                    Schedule Preference:
                  </label>
                  <select
                    value={batchType}
                    onChange={(e) => setBatchType(e.target.value)}
                    className="w-full bg-noir-800 border border-gold-500/30 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400"
                  >
                    <option value="Full-Time (Weekday)">Full-Time (Mon - Thu)</option>
                    <option value="Executive Weekend">Executive Weekend (Sat - Sun)</option>
                  </select>
                </div>
              </div>

              {/* Course Perks Banner */}
              <div className="p-3 bg-gold-500/10 border border-gold-500/20 rounded-xl flex items-center justify-between text-xs">
                <span className="text-champagne-200">
                  ✦ Includes Official Certificate & Pro Vanity Kit
                </span>
                <button
                  type="button"
                  onClick={handleDownloadSyllabus}
                  className="text-gold-400 hover:text-white flex items-center space-x-1 font-mono text-[11px] underline underline-offset-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Syllabus</span>
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-600 text-noir-950 font-bold text-xs uppercase tracking-widest hover:brightness-110 shadow-lg shadow-gold-500/20 transition flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-4 h-4 fill-noir-950" />
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Application Received */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>

            <h3 className="text-2xl font-display font-bold text-white">
              Application Submitted!
            </h3>

            <p className="text-xs text-champagne-200/80 max-w-md mx-auto">
              Thank you, <strong className="text-gold-400">{name}</strong>. Our Academy Dean will reach out via WhatsApp on <span className="text-white font-mono">{phone}</span> with your batch schedule, kit details, and entrance interview slot.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleDownloadSyllabus}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-400 text-noir-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition"
              >
                <Download className="w-4 h-4" />
                <span>Save Course Syllabus</span>
              </button>

              <button
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-noir-800 hover:bg-noir-700 text-slate-300 font-medium text-xs transition"
              >
                Back to Site
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
