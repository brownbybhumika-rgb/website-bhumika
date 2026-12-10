import React from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, Compass, ShieldCheck, Heart } from 'lucide-react';

export default function AboutSection({ onBookClick }) {
  const { about, business } = STUDIO_CONFIG;

  return (
    <section 
      id="about" 
      className="relative w-full py-24 sm:py-32 bg-espresso-900 text-champagne-100 overflow-hidden border-t border-b border-champagne-500/15"
    >
      {/* Background Accent Gradients */}
      <div className="pointer-events-none absolute top-0 right-0 w-96 h-96 bg-champagne-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="pointer-events-none absolute bottom-0 left-0 w-96 h-96 bg-espresso-700/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16 sm:mb-20">
          <div className="flex items-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
            <span>STUDIO PHILOSOPHY • PUNE</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-champagne-50 mb-6 leading-[1.15]">
            Look Good. Feel Good. <br />
            <span className="italic font-normal gold-text-gradient">Be You.</span>
          </h2>
          <p className="text-base sm:text-lg text-champagne-200/90 leading-relaxed font-light">
            {about.philosophy}
          </p>
        </div>

        {/* Editorial 2-Column Split: Visuals & Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Visual Showcase (5 Cols) with Subtle 3D Depth */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Primary Artist & Studio Visual */}
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden glass-panel-gold border border-champagne-500/30 shadow-2xl group">
                <img 
                  src="/images/founder-bhumika.jpg" 
                  alt="Bhumika — Creative Director & Founder, Brown by Bhumika" 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-95"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-transparent to-transparent opacity-80" />
                
                {/* Visual Label */}
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400 mb-1">
                    CREATIVE DIRECTOR & FOUNDER
                  </p>
                  <p className="font-serif text-xl text-warmIvory">
                    Bhumika
                  </p>
                </div>
              </div>

              {/* Overlapping Floating Badge */}
              <div className="absolute -bottom-6 -right-4 sm:-right-6 glass-panel px-5 py-4 rounded-xl border border-champagne-500/30 shadow-xl max-w-[200px]">
                <div className="flex items-center space-x-1 text-champagne-400 mb-1">
                  <Compass className="w-4 h-4 text-champagne-500" />
                  <span className="text-[11px] font-mono tracking-widest uppercase">PUNE, INDIA</span>
                </div>
                <p className="text-xs text-champagne-200 font-light leading-snug">
                  Goodluck Chowk, Deccan Gymkhana
                </p>
              </div>
            </div>
          </div>

          {/* Narrative & Philosophy Pillars (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-8">
            <div className="space-y-5 text-sm sm:text-base text-champagne-200/90 leading-relaxed font-light">
              {about.paragraphs.map((p, idx) => (
                <p key={idx}>
                  {p}
                </p>
              ))}
            </div>

            {/* 3 Core Editorial Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-champagne-500/20">
              {about.pillars.map((pillar, idx) => (
                <div key={idx} className="space-y-2">
                  <span className="font-mono text-xs text-champagne-500 font-bold tracking-widest block">
                    0{idx + 1}
                  </span>
                  <h3 className="font-serif text-base text-champagne-100 font-medium">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-champagne-300/80 leading-relaxed font-light">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                onClick={() => onBookClick(null, "Consultation")}
                className="px-6 py-3 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all shadow-lg shadow-champagne-500/20"
              >
                Book Your Consultation
              </button>
              <div className="flex items-center space-x-2 text-xs font-mono tracking-wider text-champagne-300">
                <ShieldCheck className="w-4 h-4 text-champagne-400" />
                <span>Verified 5.0 Google Rating</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
