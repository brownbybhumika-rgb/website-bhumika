import React, { useState, useRef } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, ArrowRight, Play } from 'lucide-react';

function ExperienceCard({ exp, idx, onBookExperience }) {
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Play was prevented or interrupted
        });
      }
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleTouchToggle = () => {
    if (!exp.video) return;
    if (isHovered) {
      setIsHovered(false);
      if (videoRef.current) videoRef.current.pause();
    } else {
      setIsHovered(true);
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  return (
    <div 
      className="glass-panel rounded-2xl overflow-hidden border border-champagne-500/20 hover:border-champagne-500/40 transition-all duration-500 flex flex-col group relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleTouchToggle}
    >
      {/* Large Editorial Image & Video Preview */}
      <div className="relative aspect-[16/10] overflow-hidden bg-espresso-950">
        {/* Base Poster Image */}
        <img 
          src={exp.image} 
          alt={exp.title} 
          className={`w-full h-full object-cover object-center transition-transform duration-700 filter brightness-95 ${
            isHovered ? 'scale-105' : 'scale-100'
          }`}
          loading="lazy"
        />

        {/* Dynamic Video on Hover */}
        {exp.video && (
          <video
            ref={videoRef}
            src={exp.video}
            muted
            loop
            playsInline
            preload="metadata"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 pointer-events-none ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Ambient Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-espresso-950/20 to-transparent pointer-events-none" />
        
        {/* Top-Left Badge */}
        <div className="absolute top-4 left-4 z-10 pointer-events-none">
          <span className="glass-panel px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-300 border border-champagne-500/30">
            {exp.badge}
          </span>
        </div>

        {/* Top-Right Motion Pill (when video is available) */}
        {exp.video && (
          <div className="absolute top-4 right-4 z-10 pointer-events-none transition-all duration-300">
            <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase border transition-all duration-300 ${
              isHovered 
                ? 'bg-champagne-500/25 border-champagne-400 text-champagne-100 backdrop-blur-md shadow-lg shadow-champagne-500/10' 
                : 'bg-espresso-950/60 border-champagne-500/30 text-champagne-300/80 backdrop-blur-sm'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full transition-colors ${
                isHovered ? 'bg-emerald-400 animate-pulse' : 'bg-champagne-400'
              }`} />
              <span>{isHovered ? 'Live Motion' : 'Hover to Play'}</span>
            </span>
          </div>
        )}

        {/* Price Guide Tag */}
        <div className="absolute bottom-4 right-4 z-10 pointer-events-none">
          <span className="glass-panel-gold px-3 py-1 rounded-full text-xs font-mono tracking-wider text-warmIvory border border-champagne-500/40 font-medium">
            {exp.priceGuide}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-champagne-500 font-bold">
              0{idx + 1}
            </span>
            <h3 className="font-serif text-2xl text-champagne-100 group-hover:text-champagne-400 transition-colors">
              {exp.title}
            </h3>
          </div>
          <p className="text-sm text-champagne-200/90 leading-relaxed font-light">
            {exp.shortDesc}
          </p>
        </div>

        {/* Features List */}
        <ul className="space-y-2 py-4 border-t border-b border-champagne-500/15">
          {exp.features.map((feat, fIdx) => (
            <li key={fIdx} className="flex items-center space-x-2.5 text-xs text-champagne-300/80 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-champagne-500" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {/* Action */}
        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-widest text-champagne-400">
            Bespoke Atelier Protocol
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBookExperience(exp.title, "Experience");
            }}
            className="px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all flex items-center space-x-1.5 shadow-md shadow-champagne-500/20"
          >
            <span>Reserve Session</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
}

export default function SignatureExperiences({ onBookExperience }) {
  const experiences = STUDIO_CONFIG.signatureExperiences;

  return (
    <section 
      id="experiences" 
      className="relative w-full py-24 sm:py-32 bg-espresso-900 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
            <span>EXCLUSIVITY & ARTISTRY</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-tight text-champagne-50">
            Signature <span className="italic font-normal gold-text-gradient">Experiences</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-champagne-200/80 font-light">
            More than salon treatments — comprehensive transformations conceptualized from consultation to final presentation.
          </p>
        </div>

        {/* Experiences Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {experiences.map((exp, idx) => (
            <ExperienceCard 
              key={exp.id} 
              exp={exp} 
              idx={idx} 
              onBookExperience={onBookExperience} 
            />
          ))}
        </div>

      </div>
    </section>
  );
}
