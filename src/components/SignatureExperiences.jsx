import React, { useState, useRef, useEffect, useCallback } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

/* ─── DESKTOP EXPERIENCE CARD (HOVER PLAYBACK) ─── */
function DesktopExperienceCard({ exp, idx, onBookExperience }) {
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      if (videoRef.current.readyState > 0) {
        videoRef.current.currentTime = 0;
      }
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <div 
      className="glass-panel rounded-2xl overflow-hidden border border-champagne-500/20 hover:border-champagne-500/40 transition-all duration-500 flex flex-col group relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Editorial Image & Video Preview */}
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
            preload="none"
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
            onClick={() => onBookExperience(exp.title, "Experience")}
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

/* ─── MOBILE TINDER-STYLE CARD COMPONENT (WITH AUTOPLAY) ─── */
function MobileStackedCard({ exp, idx, total, isActive, stackDepth, dragOffset, isDragging, onBookExperience }) {
  const videoRef = useRef(null);

  // Auto-play video immediately when card is active / on top in mobile mode
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !exp.video) return;

    if (isActive) {
      if (video.readyState > 0) {
        video.currentTime = 0;
      }
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [isActive, exp.video]);

  // Calculate dynamic stacking styles
  let transformStyle = '';
  let opacityStyle = 1;
  let zIndex = 30 - stackDepth * 10;
  let pointerEvents = isActive ? 'auto' : 'none';

  const dragProgress = isActive ? Math.min(Math.abs(dragOffset.x) / 160, 1) : 0;

  if (isActive) {
    const rot = dragOffset.x * 0.06;
    transformStyle = `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${rot}deg)`;
    opacityStyle = Math.max(1 - Math.abs(dragOffset.x) / 380, 0.2);
  } else if (stackDepth === 1) {
    const yOffset = 14 - dragProgress * 14;
    const scale = 0.95 + dragProgress * 0.05;
    transformStyle = `translate3d(0, ${yOffset}px, 0) scale(${scale})`;
    opacityStyle = 0.85 + dragProgress * 0.15;
  } else if (stackDepth === 2) {
    const yOffset = 28 - dragProgress * 14;
    const scale = 0.90 + dragProgress * 0.05;
    transformStyle = `translate3d(0, ${yOffset}px, 0) scale(${scale})`;
    opacityStyle = 0.50 + dragProgress * 0.35;
  } else {
    transformStyle = `translate3d(0, 36px, 0) scale(0.85)`;
    opacityStyle = 0;
  }

  return (
    <div 
      className="absolute inset-0 glass-panel rounded-2xl overflow-hidden border border-champagne-500/25 shadow-2xl flex flex-col select-none touch-none"
      style={{
        transform: transformStyle,
        opacity: opacityStyle,
        zIndex,
        pointerEvents,
        transition: isDragging && isActive ? 'none' : 'transform 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.15), opacity 0.3s ease',
        transformOrigin: '50% 100%'
      }}
    >
      {/* Video & Poster Media Area */}
      <div className="relative aspect-[16/10] overflow-hidden bg-espresso-950 flex-shrink-0">
        <img 
          src={exp.image} 
          alt={exp.title} 
          className="w-full h-full object-cover object-center filter brightness-95"
          loading="eager"
        />

        {exp.video && (
          <video
            ref={videoRef}
            src={isActive ? exp.video : undefined}
            muted
            loop
            playsInline
            autoPlay={isActive}
            preload={isActive ? 'auto' : 'none'}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 pointer-events-none ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-espresso-950/20 to-transparent pointer-events-none" />

        {/* Top-Left Badge */}
        <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none">
          <span className="glass-panel px-2.5 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-300 border border-champagne-500/30">
            {exp.badge}
          </span>
        </div>

        {/* Price Guide Tag */}
        <div className="absolute bottom-3.5 right-3.5 z-10 pointer-events-none">
          <span className="glass-panel-gold px-2.5 py-1 rounded-full text-[11px] font-mono tracking-wider text-warmIvory border border-champagne-500/40 font-medium">
            {exp.priceGuide}
          </span>
        </div>

        {/* Real-time Tinder Swipe Direction Hint */}
        {isActive && Math.abs(dragOffset.x) > 25 && (
          <div 
            className={`absolute top-4 right-4 z-20 px-3 py-1 rounded-full font-mono text-[11px] font-bold tracking-widest uppercase border transition-all ${
              dragOffset.x > 0 
                ? 'bg-champagne-500/30 text-champagne-200 border-champagne-400' 
                : 'bg-rose-500/30 text-rose-200 border-rose-400'
            }`}
          >
            {dragOffset.x > 0 ? '← PREV' : 'NEXT →'}
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 bg-espresso-950/80">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-mono text-champagne-500 font-bold">
              0{idx + 1} / 0{total}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl text-champagne-100 font-normal">
              {exp.title}
            </h3>
          </div>
          <p className="text-xs text-champagne-200/90 leading-relaxed font-light line-clamp-2">
            {exp.shortDesc}
          </p>
        </div>

        {/* Features List */}
        <ul className="space-y-1.5 py-2.5 border-t border-b border-champagne-500/15">
          {exp.features.slice(0, 3).map((feat, fIdx) => (
            <li key={fIdx} className="flex items-center space-x-2 text-[11px] text-champagne-300/80 font-mono truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-champagne-500 flex-shrink-0" />
              <span className="truncate">{feat}</span>
            </li>
          ))}
        </ul>

        {/* Action Button */}
        <div className="pt-1 flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-widest text-champagne-400/80">
            Bespoke Session
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBookExperience(exp.title, "Experience");
            }}
            className="px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all flex items-center space-x-1.5 shadow-md shadow-champagne-500/20 active:scale-95"
          >
            <span>Reserve</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── MOBILE TINDER DECK CONTAINER (SWIPABLE) ─── */
function MobileExperiencesStack({ experiences, onBookExperience }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 });

  const total = experiences.length;

  const handleNext = useCallback(() => {
    setDragOffset({ x: -280, y: 0 });
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
      setDragOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }, 200);
  }, [total]);

  const handlePrev = useCallback(() => {
    setDragOffset({ x: 280, y: 0 });
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + total) % total);
      setDragOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }, 200);
  }, [total]);

  // Touch Swipe Gesture Handlers
  const onTouchStart = (e) => {
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };
    setIsDragging(true);
  };

  const onTouchMove = (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const diffX = touch.clientX - touchStartRef.current.x;
    const diffY = touch.clientY - touchStartRef.current.y;

    // Only intercept horizontal swipes
    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (e.cancelable) e.preventDefault();
      setDragOffset({ x: diffX, y: diffY * 0.25 });
    }
  };

  const onTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const threshold = 65; // px
    if (dragOffset.x < -threshold) {
      handleNext();
    } else if (dragOffset.x > threshold) {
      handlePrev();
    } else {
      // Snap back
      setDragOffset({ x: 0, y: 0 });
    }
  };

  // Mouse drag support for desktop devtools testing
  const onMouseDown = (e) => {
    touchStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now()
    };
    setIsDragging(true);
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    const diffX = e.clientX - touchStartRef.current.x;
    const diffY = e.clientY - touchStartRef.current.y;
    setDragOffset({ x: diffX, y: diffY * 0.2 });
  };

  const onMouseUp = () => {
    if (isDragging) {
      onTouchEnd();
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center">
      {/* Micro-Instructions */}
      <div className="w-full flex items-center justify-between mb-4 px-2 text-champagne-400/80 font-mono text-[10px] uppercase tracking-widest">
        <span className="flex items-center space-x-1">
          <Sparkles className="w-3 h-3 text-champagne-500" />
          <span>Swipe Deck</span>
        </span>
        <span className="text-champagne-300 font-bold">
          0{currentIndex + 1} / 0{total}
        </span>
      </div>

      {/* Stacked Tinder Deck Container */}
      <div 
        className="relative w-full h-[490px] sm:h-[520px] select-none cursor-grab active:cursor-grabbing mb-6"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {experiences.map((exp, idx) => {
          // Relative depth in the circular queue
          const stackDepth = (idx - currentIndex + total) % total;
          const isActive = stackDepth === 0;

          // Only render visible cards in stack (top 3)
          if (stackDepth > 2) return null;

          return (
            <MobileStackedCard
              key={exp.id}
              exp={exp}
              idx={idx}
              total={total}
              isActive={isActive}
              stackDepth={stackDepth}
              dragOffset={isActive ? dragOffset : { x: 0, y: 0 }}
              isDragging={isDragging}
              onBookExperience={onBookExperience}
            />
          );
        })}
      </div>

      {/* Swipe Controls & Segment Indicators */}
      <div className="w-full flex items-center justify-between px-2 pt-2">
        {/* Previous Button */}
        <button
          onClick={handlePrev}
          aria-label="Previous Experience"
          className="w-11 h-11 rounded-full glass-panel border border-champagne-500/30 hover:border-champagne-500/60 active:scale-90 flex items-center justify-center text-champagne-300 transition-all shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Progress Dots */}
        <div className="flex items-center space-x-2">
          {experiences.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setDragOffset({ x: 0, y: 0 });
                setCurrentIndex(i);
              }}
              aria-label={`Go to experience ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === currentIndex 
                  ? 'w-6 bg-champagne-400 shadow-sm shadow-champagne-500/50' 
                  : 'w-1.5 bg-champagne-500/30'
              }`}
            />
          ))}
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          aria-label="Next Experience"
          className="w-11 h-11 rounded-full glass-panel border border-champagne-500/30 hover:border-champagne-500/60 active:scale-90 flex items-center justify-center text-champagne-300 transition-all shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <p className="mt-3 text-[10px] font-mono tracking-widest uppercase text-champagne-400/60 text-center">
        Swipe left/right or tap arrows to navigate
      </p>
    </div>
  );
}

/* ─── MAIN SIGNATURE EXPERIENCES SECTION ─── */
export default function SignatureExperiences({ onBookExperience }) {
  const experiences = STUDIO_CONFIG.signatureExperiences;
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <section 
      id="experiences" 
      className="relative w-full py-20 sm:py-32 bg-espresso-900 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-20">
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

        {/* Render only the active viewport layout so hidden mobile/desktop videos don't compete on initial load */}
        {isDesktop ? (
          <div className="grid grid-cols-2 gap-8 lg:gap-10">
            {experiences.map((exp, idx) => (
              <DesktopExperienceCard 
                key={exp.id} 
                exp={exp} 
                idx={idx} 
                onBookExperience={onBookExperience} 
              />
            ))}
          </div>
        ) : (
          <div>
            <MobileExperiencesStack 
              experiences={experiences} 
              onBookExperience={onBookExperience} 
            />
          </div>
        )}

      </div>
    </section>
  );
}
