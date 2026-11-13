import React, { useState, useRef } from 'react';
import { ArrowRight, Sparkles, ChevronDown, ChevronUp, Check, Layers, Calendar } from 'lucide-react';

/**
 * ClubbedServiceCard
 * Award-winning luxury 3D Interactive Card for Clubbed Service Collections:
 * - Real-time 3D tilt perspective responding to cursor position
 * - Dynamic champagne-gold specular light sheen tracking cursor
 * - Unique dedicated photorealistic luxury salon image per card (zero duplicates!)
 * - Shows Starting Tariff, price range, and service count
 * - Expandable sub-services menu listing every rate card item & exact price
 * - Quick one-click booking integration
 */
export default function ClubbedServiceCard({ club, onSelectService }) {
  const cardRef = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [transformStyle, setTransformStyle] = useState({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)'
  });
  const [glareStyle, setGlareStyle] = useState({
    opacity: 0,
    background: 'radial-gradient(circle at 50% 50%, rgba(198, 164, 119, 0.35) 0%, transparent 65%)'
  });

  const handleMouseMove = (e) => {
    // Only tilt when not interacting with expanded sub-list
    if (isExpanded) return;

    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPct = x / rect.width;
    const yPct = y / rect.height;

    // Gentle 3D tilt (max +/- 8 degrees)
    const tiltX = (0.5 - yPct) * 8;
    const tiltY = (xPct - 0.5) * 8;

    setTransformStyle({
      transform: `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`,
      transition: 'transform 0.08s ease-out'
    });

    setGlareStyle({
      opacity: 0.75,
      background: `radial-gradient(circle at ${(xPct * 100).toFixed(1)}% ${(yPct * 100).toFixed(1)}%, rgba(244, 238, 229, 0.22) 0%, rgba(198, 164, 119, 0.18) 30%, transparent 65%)`
    });
  };

  const handleMouseLeave = () => {
    setTransformStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)'
    });
    setGlareStyle(prev => ({
      ...prev,
      opacity: 0
    }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={transformStyle}
      className="group relative rounded-2xl overflow-hidden glass-panel border border-champagne-500/20 hover:border-champagne-500/60 transition-all duration-300 flex flex-col shadow-xl hover:shadow-2xl hover:shadow-champagne-500/15 will-change-transform select-none"
    >
      {/* 1. Dynamic Specular Gold Glare Layer */}
      <div 
        className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300 rounded-2xl"
        style={glareStyle}
      />

      {/* 2. Visual Media Frame */}
      <div className="relative aspect-[16/10] overflow-hidden bg-espresso-950">
        <img
          src={club.image}
          alt={club.title}
          className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-700 filter brightness-95 contrast-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-espresso-950/45 to-transparent" />

        {/* 3D Floating Category Badges */}
        <div 
          className="absolute top-3 left-3 flex items-center space-x-1.5 z-20"
          style={{ transform: 'translateZ(20px)' }}
        >
          <span className="glass-panel px-2.5 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-200 border border-champagne-500/30 backdrop-blur-md shadow-sm">
            {club.department}
          </span>
        </div>

        {club.highlight && (
          <div 
            className="absolute top-3 right-3 z-20"
            style={{ transform: 'translateZ(20px)' }}
          >
            <span className="glass-panel-gold px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider text-warmIvory border border-champagne-500/40 font-semibold flex items-center space-x-1 shadow-sm">
              <Sparkles className="w-2.5 h-2.5 text-champagne-400" />
              <span>Signature Club</span>
            </span>
          </div>
        )}

        {/* Sub-services count pill */}
        <div className="absolute bottom-2.5 right-3 z-20">
          <span className="glass-panel px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider text-champagne-300 border border-champagne-500/30 flex items-center space-x-1 backdrop-blur-md">
            <Layers className="w-2.5 h-2.5 text-champagne-400" />
            <span>{club.serviceCount || club.services.length} Services Clubbed</span>
          </span>
        </div>
      </div>

      {/* 3. Card Body with 3D Depth Layer */}
      <div 
        className="p-5 flex-1 flex flex-col justify-between space-y-4 relative z-20"
        style={{ transform: 'translateZ(15px)' }}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg sm:text-xl text-champagne-100 group-hover:text-champagne-300 transition-colors font-normal leading-snug">
              {club.title}
            </h3>
          </div>
          
          <p className="mt-1 text-xs text-champagne-300/80 font-light leading-relaxed">
            {club.tagline}
          </p>
        </div>

        {/* Price & Expand Trigger */}
        <div className="pt-3 border-t border-champagne-500/15">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-champagne-400/90 block">
                Official Studio Tariff
              </span>
              <span className="font-sans font-bold text-lg text-champagne-100 tracking-tight">
                {club.startingPrice}
              </span>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] font-mono text-champagne-400/80 block">
                Range: {club.priceRange}
              </span>
            </div>
          </div>

          {/* Expand/Collapse Accordion for Included Services */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="w-full py-2 px-3 rounded-xl glass-panel border border-champagne-500/20 hover:border-champagne-500/50 text-[11px] font-mono uppercase tracking-wider text-champagne-300 hover:text-champagne-100 flex items-center justify-between transition-all"
            aria-expanded={isExpanded}
          >
            <span className="flex items-center space-x-1.5">
              <span>{isExpanded ? "Hide Included Services" : `View ${club.services.length} Services & Rates`}</span>
            </span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-champagne-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-champagne-400" />
            )}
          </button>

          {/* Sub-Services List (Accordion) */}
          {isExpanded && (
            <div className="mt-3 pt-2 pb-1 space-y-2 border-t border-champagne-500/15 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
              {club.services.map((sub, idx) => (
                <div 
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectService(sub.name, club.department);
                  }}
                  className="p-2 rounded-lg bg-espresso-900/60 hover:bg-espresso-900 border border-champagne-500/15 flex items-center justify-between text-xs transition-colors cursor-pointer group/item"
                >
                  <div className="flex-1 pr-2">
                    <span className="text-champagne-200 group-hover/item:text-champagne-100 font-medium block">
                      {sub.name}
                    </span>
                    {sub.desc && (
                      <span className="text-[10px] text-champagne-400/70 font-light block line-clamp-1">
                        {sub.desc}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <span className="font-mono font-bold text-champagne-300 group-hover/item:text-champagne-100">
                      {sub.price}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectService(sub.name, club.department);
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-champagne-500/20 group-hover/item:bg-champagne-500 text-champagne-200 group-hover/item:text-espresso-950 font-bold transition-colors"
                      title="Book this specific service"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Action Button */}
          <div className="mt-3.5 flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectService(club.title, club.department);
              }}
              className="flex-1 py-2.5 rounded-full text-xs font-mono uppercase tracking-wider bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-champagne-500/20"
              style={{ transform: 'translateZ(25px)' }}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
