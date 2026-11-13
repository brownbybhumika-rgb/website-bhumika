import React, { useState, useRef } from 'react';
import { ArrowLeftRight, Clock, UserCheck, Layers, Sparkles } from 'lucide-react';

export default function Transformation3D({ onBookClick }) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const containerRef = useRef(null);

  const stages = [
    {
      step: "01",
      title: "Initial Diagnostic & Silhouette",
      image: "/images/transformation-before.jpg",
      note: "Dry ends, uneven density, and unshaped layers. Structural scalp and face-shape mapping conducted."
    },
    {
      step: "02",
      title: "French Precision Layering",
      image: "/images/transformation-mid.jpg",
      note: "Curtain bangs sculpted with shears, weight removed from back crown to create natural bounce."
    },
    {
      step: "03",
      title: "The Final Haute Reveal",
      image: "/images/transformation-after.jpg",
      note: "Infused with K18 peptide bond builder, glazed with diamond gloss, and set with ceramic rollers."
    }
  ];

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const clampedX = Math.max(0, Math.min(x, rect.width));
    setSliderPos((clampedX / rect.width) * 100);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    handleMove(e.clientX);
  };

  const handleMouseMove = (e) => {
    if (isDragging) handleMove(e.clientX);
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <section id="transformations" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto border-t border-white/10">
      
      {/* Header */}
      <div className="max-w-3xl mb-16">
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/50 block mb-3">
          Metamorphosis Case Archive
        </span>
        <h2 className="text-3xl sm:text-5xl font-display font-light text-white tracking-tight">
          From One Picture to Another: <br />
          <span className="italic font-serif text-white/80">The Haircraft Transformation</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-white/60 leading-relaxed font-sans">
          Drag the interactive divider below to reveal the metamorphosis captured in the studio video. Every cut is engineered to enhance natural bone structure.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Interactive Split Drag Comparison */}
        <div className="lg:col-span-8">
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchMove={(e) => e.touches.length && handleMove(e.touches[0].clientX)}
            className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-black cursor-ew-resize select-none border border-white/15 shadow-2xl"
          >
            {/* After Image (Full background) */}
            <img
              src="/images/transformation-after.jpg"
              alt="Haute Hair Transformation - After"
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
            />
            <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded bg-black/80 backdrop-blur-md border border-white/20 text-white font-mono text-[11px] uppercase tracking-wider">
              ✦ AFTER: HAUTE SILHOUETTE
            </div>

            {/* Before Image (Clipped by slider position) */}
            <div
              className="absolute inset-0 overflow-hidden select-none pointer-events-none"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src="/images/transformation-before.jpg"
                alt="Hair Transformation - Before"
                className="absolute inset-0 w-full h-full object-cover max-w-none select-none"
                style={{ 
                  width: containerRef.current ? `${containerRef.current.offsetWidth}px` : '100%',
                  height: '100%' 
                }}
              />
              <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded bg-black/80 backdrop-blur-md border border-white/20 text-white/70 font-mono text-[11px] uppercase tracking-wider">
                BEFORE: NATURAL TEXTURE
              </div>
            </div>

            {/* Divider Line & Handle */}
            <div
              className="absolute top-0 bottom-0 z-20 pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="h-full w-[2px] bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-2xl border border-white pointer-events-auto cursor-ew-resize hover:scale-110 transition-transform">
                <ArrowLeftRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
            </div>

            {/* Bottom drag instruction indicator */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 px-4 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/10 text-[11px] font-mono text-white/70 pointer-events-none">
              Drag horizontally to inspect transformation
            </div>
          </div>
        </div>

        {/* 3-Stage Metamorphosis Details */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border border-white/15 bg-white/[0.02] p-6 rounded-2xl space-y-4">
            <span className="font-mono text-xs uppercase tracking-wider text-white/50 block">
              Transformation Process:
            </span>

            <div className="space-y-3">
              {stages.map((st, i) => (
                <div
                  key={i}
                  onClick={() => setActiveStage(i)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start space-x-3 ${
                    activeStage === i
                      ? 'bg-white/10 border-white text-white'
                      : 'bg-white/[0.02] border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  <span className="font-mono text-xs text-white/40 mt-0.5">
                    {st.step}
                  </span>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white">
                      {st.title}
                    </p>
                    <p className="text-[11px] text-white/60 leading-relaxed font-sans">
                      {st.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2 text-xs font-mono text-white/60">
              <div className="flex justify-between">
                <span>Products Used:</span>
                <span className="text-white">Olaplex, K18, Wella</span>
              </div>
              <div className="flex justify-between">
                <span>Total Time:</span>
                <span className="text-white">3.5 Hours</span>
              </div>
            </div>

            <button
              onClick={onBookClick}
              className="w-full mt-2 py-3 rounded-xl bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition text-center shadow-lg"
            >
              Book This Transformation
            </button>
          </div>
        </div>

      </div>

    </section>
  );
}
