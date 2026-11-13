import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  Clock, 
  UserCheck, 
  Layers, 
  ArrowLeftRight, 
  Maximize2,
  CheckCircle2,
  Award,
  Scissors
} from 'lucide-react';
import { SALON_DATA } from '../data/salonData';

export default function BeforeAfterSlider({ onBookClick }) {
  const [selectedCaseIndex, setSelectedCaseIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'side-by-side'
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const containerRef = useRef(null);
  const currentCase = SALON_DATA.transformations[selectedCaseIndex];

  // Mouse / Touch Dragging Handler for Split Slider
  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const clampedX = Math.max(0, Math.min(x, rect.width));
    const percentage = (clampedX / rect.width) * 100;
    setSliderPos(percentage);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    handleMove(e.clientX);
  };

  const handleMouseMove = (e) => {
    // 3D tilt
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
      setTilt({ x: ny, y: nx });
    }

    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchMove = (e) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  return (
    <section id="transformations" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-gold-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-gold-500/30 bg-gold-500/10 text-gold-300 text-xs font-mono uppercase tracking-widest mb-4">
          <Scissors className="w-3.5 h-3.5" />
          <span>The Metamorphosis Portal</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-wide">
          One Picture to Another: <br />
          <span className="gold-text-gradient font-serif italic">Bespoke Transformations</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-champagne-200/80">
          Slide across the canvas to witness real clients before and after our signature French cutting, molecular color balancing, and HD bridal alchemy.
        </p>

        {/* Case Selector Pills */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {SALON_DATA.transformations.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedCaseIndex(idx);
                setSliderPos(50);
              }}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 border ${
                selectedCaseIndex === idx
                  ? 'bg-gold-500 text-noir-950 border-gold-400 font-semibold shadow-lg shadow-gold-500/20 scale-105'
                  : 'bg-noir-900/60 text-champagne-200 border-gold-500/20 hover:border-gold-500/50 hover:text-white'
              }`}
            >
              <span className="opacity-70 mr-1.5 font-mono">0{idx + 1}.</span>
              {item.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Comparison Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Interactive 3D Comparison Frame (8 Cols) */}
        <div className="lg:col-span-8">
          <div 
            style={{
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: isDragging ? 'none' : 'transform 0.2s ease-out'
            }}
            className="relative rounded-2xl p-[1px] bg-gradient-to-tr from-gold-500/40 via-gold-400/20 to-transparent shadow-2xl"
          >
            <div 
              ref={containerRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => {
                setIsDragging(false);
                setTilt({ x: 0, y: 0 });
              }}
              onTouchMove={handleTouchMove}
              className="relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-noir-900 cursor-ew-resize select-none border border-gold-500/30"
            >
              {viewMode === 'split' ? (
                <>
                  {/* After Image (Full background) */}
                  <img
                    src={currentCase.afterImage}
                    alt={`${currentCase.title} - After`}
                    className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
                  />
                  <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-noir-950/80 backdrop-blur-md border border-gold-500/40 text-gold-300 text-[11px] font-mono uppercase tracking-wider font-semibold">
                    ✦ AFTER: REVEAL
                  </div>

                  {/* Before Image (Clipped by slider position) */}
                  <div
                    className="absolute inset-0 overflow-hidden select-none pointer-events-none"
                    style={{ width: `${sliderPos}%` }}
                  >
                    <img
                      src={currentCase.beforeImage}
                      alt={`${currentCase.title} - Before`}
                      className="absolute inset-0 w-full h-full object-cover max-w-none select-none"
                      style={{ 
                        width: containerRef.current ? `${containerRef.current.offsetWidth}px` : '100%',
                        height: '100%' 
                      }}
                    />
                    <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-noir-950/80 backdrop-blur-md border border-slate-700 text-slate-300 text-[11px] font-mono uppercase tracking-wider">
                      BEFORE: INITIAL
                    </div>
                  </div>

                  {/* Vertical Dividing Line & Handle */}
                  <div
                    className="absolute top-0 bottom-0 z-20 pointer-events-none"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="h-full w-[2px] bg-gradient-to-b from-gold-300 via-gold-500 to-gold-400 shadow-[0_0_12px_rgba(200,155,60,0.8)]" />
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gold-500 text-noir-950 flex items-center justify-center shadow-xl border-2 border-white pointer-events-auto cursor-ew-resize transition-transform hover:scale-110">
                      <ArrowLeftRight className="w-4 h-4 stroke-[2.5]" />
                    </div>
                  </div>
                </>
              ) : (
                /* Side by Side Mode */
                <div className="grid grid-cols-2 h-full w-full">
                  <div className="relative h-full border-r border-gold-500/30 overflow-hidden">
                    <img
                      src={currentCase.beforeImage}
                      alt="Before"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-noir-950/80 text-xs text-slate-300 font-mono">
                      BEFORE
                    </div>
                  </div>
                  <div className="relative h-full overflow-hidden">
                    <img
                      src={currentCase.afterImage}
                      alt="After"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-gold-500/90 text-noir-950 text-xs font-mono font-bold">
                      AFTER
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom interactive slider controller bar */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-full bg-noir-950/85 backdrop-blur-md border border-gold-500/30 flex items-center space-x-3 text-xs text-slate-300">
                <span className="font-mono text-[10px] text-gold-400">Drag Slider</span>
                <span className="text-gold-500/40">•</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewMode(viewMode === 'split' ? 'side' : 'split');
                  }}
                  className="hover:text-white transition font-mono text-[11px] underline underline-offset-2"
                >
                  {viewMode === 'split' ? 'View Side-by-Side' : 'View Split Slider'}
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Case Details & Atelier Notes (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border-gold-500/30 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono tracking-wider uppercase bg-gold-500/15 text-gold-400 border border-gold-500/30">
                {currentCase.category}
              </span>
              <span className="text-xs font-mono text-slate-400 flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1 text-gold-400" />
                {currentCase.duration}
              </span>
            </div>

            <h3 className="text-2xl font-display font-bold text-white mb-3">
              {currentCase.title}
            </h3>

            <p className="text-sm text-champagne-200/80 leading-relaxed mb-6">
              {currentCase.description}
            </p>

            <div className="space-y-3.5 pt-4 border-t border-gold-500/20 text-xs">
              <div className="flex items-start justify-between">
                <span className="text-slate-400 flex items-center">
                  <UserCheck className="w-3.5 h-3.5 mr-1.5 text-gold-400" />
                  Master Artist
                </span>
                <span className="text-champagne-100 font-medium text-right">
                  {currentCase.masterArtist}
                </span>
              </div>

              <div className="flex items-start justify-between">
                <span className="text-slate-400 flex items-center">
                  <Layers className="w-3.5 h-3.5 mr-1.5 text-gold-400" />
                  Chemistry / Products
                </span>
                <span className="text-gold-300 font-mono text-[11px] text-right max-w-[200px]">
                  {currentCase.productsUsed}
                </span>
              </div>

              <div className="flex items-start justify-between">
                <span className="text-slate-400 flex items-center">
                  <Award className="w-3.5 h-3.5 mr-1.5 text-gold-400" />
                  Client Guarantee
                </span>
                <span className="text-emerald-400 font-medium text-right">
                  100% Satisfaction or Retouch
                </span>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gold-500/20">
              <button
                onClick={onBookClick}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-600 text-noir-950 font-bold text-xs uppercase tracking-widest hover:brightness-110 transition shadow-lg shadow-gold-500/20 flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4 fill-noir-950" />
                <span>Book This Transformation</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
