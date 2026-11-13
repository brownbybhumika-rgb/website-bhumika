import React, { useState, useRef } from 'react';
import { ArrowRight, Sparkles, Check, Clock, Heart } from 'lucide-react';

/**
 * ServiceCard3D
 * Award-winning luxury 3D Interactive Service Card:
 * - Real-time 3D tilt perspective responding to cursor position
 * - Dynamic champagne-gold specular light sheen tracking the cursor
 * - Multi-layer 3D depth (text, badge, and price pop forward in 3D space)
 * - Smooth spring physics on mouse leave
 * - Instant booking integration pre-filling service & department
 */
export default function ServiceCard3D({ item, onSelectService }) {
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)'
  });
  const [glareStyle, setGlareStyle] = useState({
    opacity: 0,
    background: 'radial-gradient(circle at 50% 50%, rgba(198, 164, 119, 0.35) 0%, transparent 65%)'
  });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPct = x / rect.width;
    const yPct = y / rect.height;

    // Gentle, elegant 3D tilt (max +/- 10 degrees for smooth luxury feel)
    const tiltX = (0.5 - yPct) * 10;
    const tiltY = (xPct - 0.5) * 10;

    setTransformStyle({
      transform: `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'transform 0.08s ease-out'
    });

    setGlareStyle({
      opacity: 0.75,
      background: `radial-gradient(circle at ${(xPct * 100).toFixed(1)}% ${(yPct * 100).toFixed(1)}%, rgba(244, 238, 229, 0.22) 0%, rgba(198, 164, 119, 0.18) 30%, transparent 65%)`
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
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
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={transformStyle}
      onClick={() => onSelectService(item.name, item.department)}
      className="group relative rounded-2xl overflow-hidden glass-panel border border-champagne-500/20 hover:border-champagne-500/60 transition-all duration-300 flex flex-col shadow-lg hover:shadow-2xl hover:shadow-champagne-500/15 will-change-transform cursor-pointer select-none"
    >
      {/* 1. Dynamic Specular Gold Glare Layer */}
      <div 
        className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300 rounded-2xl"
        style={glareStyle}
      />

      {/* 2. Visual Media Frame */}
      <div className="relative aspect-[16/10] overflow-hidden bg-espresso-950">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 filter brightness-95 contrast-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950 via-espresso-950/45 to-transparent" />

        {/* 3D Floating Category Badges */}
        <div 
          className="absolute top-3 left-3 flex items-center space-x-1.5 z-20"
          style={{ transform: 'translateZ(20px)' }}
        >
          <span className="glass-panel px-2.5 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-200 border border-champagne-500/30 backdrop-blur-md shadow-sm">
            {item.department}
          </span>
        </div>

        {item.highlight && (
          <div 
            className="absolute top-3 right-3 z-20"
            style={{ transform: 'translateZ(20px)' }}
          >
            <span className="glass-panel-gold px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider text-warmIvory border border-champagne-500/40 font-semibold flex items-center space-x-1 shadow-sm">
              <Sparkles className="w-2.5 h-2.5 text-champagne-400" />
              <span>Signature</span>
            </span>
          </div>
        )}

        {/* Subcategory Pill inside photo */}
        <div className="absolute bottom-2.5 left-3 z-20">
          <span className="text-[10px] font-mono tracking-wider text-champagne-300/90 uppercase font-medium">
            {item.subcategory}
          </span>
        </div>
      </div>

      {/* 3. Card Body with 3D Depth Layer */}
      <div 
        className="p-5 flex-1 flex flex-col justify-between space-y-4 relative z-20"
        style={{ transform: 'translateZ(15px)' }}
      >
        <div>
          <h3 className="font-serif text-lg sm:text-xl text-champagne-100 group-hover:text-champagne-300 transition-colors font-normal leading-snug">
            {item.name}
          </h3>
          <p className="mt-1 text-xs text-champagne-300/70 font-light line-clamp-1">
            Personalized salon ritual by trained studio stylists
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="pt-3 border-t border-champagne-500/15 flex items-center justify-between">
          <div>
            <span className="text-[9px] font-mono uppercase tracking-widest text-champagne-400/90 block">
              Official Tariff
            </span>
            <span className="font-sans font-bold text-lg text-champagne-100 tracking-tight">
              {item.price}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectService(item.name, item.department);
            }}
            className="px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 hover:scale-105 active:scale-95 transition-all flex items-center space-x-1.5 shadow-md shadow-champagne-500/20"
            style={{ transform: 'translateZ(25px)' }}
          >
            <span>Book</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
