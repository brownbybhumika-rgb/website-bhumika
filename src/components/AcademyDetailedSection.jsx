import React from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  Award, 
  Briefcase, 
  CheckCircle2, 
  Sparkles, 
  Download,
  Users,
  Video
} from 'lucide-react';
import { SALON_DATA } from '../data/salonData';

export default function AcademyDetailedSection({ onApplyClick }) {
  const steps = [
    {
      num: "01",
      title: "Hair Trichology & Anatomy",
      desc: "Deep dive into hair follicle biology, scalp pH diagnostics, and European scissor ergonomics."
    },
    {
      num: "02",
      title: "Color Chemistry & Balayage",
      desc: "Live formulation masterclasses: foil placement geometry, babylights, gloss glazes, and color corrections."
    },
    {
      num: "03",
      title: "Ultra-HD & Airbrush Bridal",
      desc: "Mastering waterproof airbrush formulas, 3D contouring, 12 regional bridal draping styles, and jewellery placement."
    },
    {
      num: "04",
      title: "Studio Launch & Digital Brand",
      desc: "Lighting setups for Instagram/TikTok transformations, client consultation psychology, and salon business management."
    }
  ];

  return (
    <section id="academy-details" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-gold-500/10 rounded-full blur-[160px] pointer-events-none" />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-gold-500/30 bg-gold-500/10 text-gold-300 text-xs font-mono uppercase tracking-widest mb-4">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>The Next Generation of Masters</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-wide">
          Bhūmika International <br />
          <span className="gold-text-gradient font-serif italic">Beauty Academy</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-champagne-200/80">
          Learn directly under Creative Director Bhumika. Turn your passion into an elite luxury career with CIDESCO-aligned certification and guaranteed industry placements.
        </p>
      </div>

      {/* 4-Step Learning Roadmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {steps.map((st, i) => (
          <div
            key={i}
            className="glass-panel p-6 rounded-2xl border-gold-500/20 hover:border-gold-500/50 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-display font-bold text-3xl text-gold-500/60 group-hover:text-gold-400 transition-colors">
                  {st.num}
                </span>
                <span className="w-2 h-2 rounded-full bg-gold-400/50" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2 group-hover:text-gold-300 transition-colors">
                {st.title}
              </h3>
              <p className="text-xs text-champagne-300/70 leading-relaxed">
                {st.desc}
              </p>
            </div>
            <div className="mt-6 pt-3 border-t border-gold-500/10 flex items-center text-[10px] font-mono text-gold-400">
              <span>MODULE CERTIFIED</span>
            </div>
          </div>
        ))}
      </div>

      {/* Academy Perks & Training Facility Callout */}
      <div className="glass-panel-gold rounded-3xl p-8 sm:p-12 border-gold-500/40 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-8 space-y-6">
            <span className="text-xs font-mono uppercase tracking-widest text-gold-400 font-semibold">
              ✦ Why Industry Leaders Train With Us
            </span>
            <h3 className="text-2xl sm:text-4xl font-display font-bold text-white">
              Every Student Graduates With a Professional Portfolio & Live Model Experience
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                { title: "Vanity Kit Included", text: "Worth ₹45,000 with branded shears, airbrush gun & brushes." },
                { title: "40+ Live Models", text: "Practice on diverse skin tones, undertones, and hair textures." },
                { title: "CIDESCO Certification", text: "Globally recognized credential valid across 33+ nations." },
                { title: "100% Studio Placement", text: "Direct placement in luxury salons, film crews & bridal agencies." }
              ].map((perk, pIdx) => (
                <div key={pIdx} className="flex items-start space-x-3">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wide">
                      {perk.title}
                    </h4>
                    <p className="text-xs text-champagne-300/70 mt-0.5">
                      {perk.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              <button
                onClick={() => onApplyClick("Master Diploma in Professional Cosmetology")}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-noir-950 font-bold text-xs uppercase tracking-widest hover:brightness-110 shadow-lg shadow-gold-500/20 transition flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4 fill-noir-950" />
                <span>Apply for Next Batch</span>
              </button>

              <button
                onClick={() => onApplyClick("Master Diploma in Professional Cosmetology")}
                className="px-6 py-3.5 rounded-xl border border-gold-400/50 text-gold-300 hover:text-white hover:border-gold-400 transition text-xs font-mono uppercase tracking-wider flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Academy Prospectus</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 bg-noir-950/80 rounded-2xl border border-gold-500/20 text-center">
            <div className="w-14 h-14 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center text-gold-400 mb-3">
              <Users className="w-7 h-7" />
            </div>
            <p className="text-3xl font-display font-bold text-white">2,400+</p>
            <p className="text-xs font-mono uppercase text-gold-400 mt-1">Alumni Worldwide</p>
            <p className="text-xs text-slate-400 mt-2 max-w-xs">
              Graduates working across Bollywood productions, London fashion weeks, and private luxury studios.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
