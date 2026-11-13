import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, Calendar, ArrowRight, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Exact start and end timestamps for each of the 9 authentic video scenes in the master reel
// Perfectly synchronized 1:1 with each service scene from start to cut frame completion
const SERVICE_TIMESTAMPS = [
  { index: 0, start: 0.00, end: 1.15, name: "Ladies' Haircut & Blowdry" },
  { index: 1, start: 1.15, end: 2.08, name: "Creative Director Bhumika Signature" },
  { index: 2, start: 2.08, end: 3.40, name: "Color Classics & French Balayage" },
  { index: 3, start: 3.40, end: 4.80, name: "Nashi Spa & Restorative Treatments" },
  { index: 4, start: 4.80, end: 5.80, name: "Advanced Skin & Clinical Facials" },
  { index: 5, start: 5.80, end: 6.80, name: "Therapeutic Massages & Reflexology" },
  { index: 6, start: 6.80, end: 7.90, name: "Pedilogix & Bombini Nail Rituals" },
  { index: 7, start: 7.90, end: 8.90, name: "Male Grooming Concept" },
  { index: 8, start: 8.90, end: 10.00, name: "Italian RICA & Peel-Off Waxing" }
];

/**
 * 3D Overlaid Floating Glass Tariff Card
 * Floats on top of the full-bleed background video
 * Alternates left / right in 3D perspective
 */
function FloatingTariffCard({
  service,
  index,
  total,
  onSelectService,
  cardRefCallback
}) {
  const cardRef = useRef(null);
  const [showRates, setShowRates] = useState(false);
  const [glareStyle, setGlareStyle] = useState({ opacity: 0 });

  const isEven = index % 2 === 0; // 0, 2, 4, 6, 8 -> Card on Right | 1, 3, 5, 7, 9 -> Card on Left

  // Specular sheen on cursor move
  const handleMouseMove = (e) => {
    if (showRates) return;
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;

    setGlareStyle({
      opacity: 0.5,
      background: `radial-gradient(circle at ${(xPct * 100).toFixed(1)}% ${(yPct * 100).toFixed(1)}%, rgba(244, 238, 229, 0.22) 0%, rgba(198, 164, 119, 0.15) 35%, transparent 65%)`
    });
  };

  const handleMouseLeave = () => {
    setGlareStyle({ opacity: 0 });
  };

  return (
    <div
      ref={cardRefCallback}
      className={`absolute inset-0 flex items-center p-3 sm:p-6 lg:p-12 select-none will-change-transform ${
        isEven ? 'justify-center lg:justify-end' : 'justify-center lg:justify-start'
      }`}
      style={{
        opacity: 0,
        transform: 'translate3d(0, 25px, 0) scale(0.92)',
        pointerEvents: 'none',
        transition: 'none' // Controlled strictly via RAF ScrollTrigger
      }}
    >
      <div 
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="w-full max-w-lg lg:max-w-xl relative will-change-transform"
      >
        <div className="relative rounded-2xl sm:rounded-3xl p-6 sm:p-8 bg-espresso-950/85 backdrop-blur-2xl border border-champagne-500/40 shadow-[0_30px_70px_rgba(0,0,0,0.92)] hover:border-champagne-500/70 transition-all duration-300 overflow-hidden">
          
          {/* Specular Glare */}
          <div 
            className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300 rounded-3xl"
            style={glareStyle}
          />

          {/* Subheader: Index & Department */}
          <div className="flex items-center justify-between text-champagne-400 font-mono text-[11px] uppercase tracking-[0.25em] mb-2.5">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-champagne-200">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
              <span>•</span>
              <span className="truncate">{service.department}</span>
            </div>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[9px] font-mono tracking-widest bg-champagne-500/15 border border-champagne-500/30 text-champagne-300">
              ATELIER SERVICE
            </span>
          </div>

          {/* Title */}
          <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-warmIvory font-light tracking-tight leading-snug mb-2">
            {service.title}
          </h3>

          {/* Tagline */}
          <p className="text-xs sm:text-sm text-champagne-200/85 font-light leading-relaxed mb-4 line-clamp-2">
            {service.tagline}
          </p>

          {/* Inclusions */}
          <div className="mb-4 sm:mb-5 space-y-1.5 pt-3.5 border-t border-champagne-500/20">
            <span className="text-[10px] font-mono uppercase tracking-widest text-champagne-400/90 block mb-1.5">
              Verified Tariff Inclusions:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-hidden">
              {service.services.slice(0, 4).map((item, i) => (
                <span 
                  key={i}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider bg-espresso-900/90 border border-champagne-500/25 text-champagne-300"
                >
                  {item.name} • <strong className="text-champagne-100">{item.price}</strong>
                </span>
              ))}
              {service.services.length > 4 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-champagne-400/80 bg-espresso-900/60">
                  +{service.services.length - 4} more
                </span>
              )}
            </div>
          </div>

          {/* Official Tariff & Action */}
          <div className="pt-3.5 border-t border-champagne-500/20 flex flex-row items-center justify-between gap-3">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-champagne-400/90 block">
                Official Studio Tariff
              </span>
              <span className="font-sans font-bold text-xl sm:text-2xl text-champagne-100 tracking-tight">
                {service.startingPrice}
              </span>
              <span className="text-[10px] font-mono text-champagne-400/70 block">
                {service.priceRange}
              </span>
            </div>

            <button
              onClick={() => onSelectService(service.title, service.department)}
              className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs font-mono uppercase tracking-wider bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-champagne-500/20 flex items-center justify-center space-x-1.5 flex-shrink-0"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Service</span>
            </button>
          </div>

          {/* Expand Full Rates Accordion */}
          <div className="mt-3.5 pt-2.5 border-t border-champagne-500/10">
            <button
              onClick={() => setShowRates(!showRates)}
              className="text-[10px] font-mono uppercase tracking-widest text-champagne-400 hover:text-champagne-200 transition-colors flex items-center space-x-1"
            >
              <span>{showRates ? "Close Tariff Breakdown" : `View All ${service.services.length} Services & Rates`}</span>
              {showRates ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {showRates && (
              <div className="mt-2.5 space-y-1.5 max-h-36 sm:max-h-44 overflow-y-auto pr-1">
                {service.services.map((sub, idx) => (
                  <div 
                    key={idx}
                    onClick={() => onSelectService(sub.name, service.department)}
                    className="p-2 rounded-lg bg-espresso-900/90 hover:bg-espresso-900 border border-champagne-500/15 flex items-center justify-between text-xs cursor-pointer group/rate"
                  >
                    <div className="truncate mr-2">
                      <span className="text-champagne-200 group-hover/rate:text-champagne-100 font-medium block truncate">
                        {sub.name}
                      </span>
                      {sub.desc && (
                        <span className="text-[10px] text-champagne-400/70 font-light block truncate">
                          {sub.desc}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <span className="font-mono font-bold text-champagne-300">
                        {sub.price}
                      </span>
                      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-champagne-500/20 text-champagne-300 group-hover/rate:bg-champagne-500 group-hover/rate:text-espresso-950 font-bold transition-colors">
                        Book
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

/**
 * Salon Highlights — Scroll-Play-HardStop Interaction
 * 1. User scrolls -> Video plays through the service scene first
 * 2. At scene completion -> Video HARD STOPS and the card pops up
 * 3. User scrolls again for next section -> Card feeds out, next scene plays, hard stops, and next card pops up
 */
export default function ServicesCatalogue({ onSelectService }) {
  const containerRef = useRef(null);
  const stickyRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const cardElementsRef = useRef([]);

  const clubbedServices = STUDIO_CONFIG.clubbedServices || [];
  const total = clubbedServices.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Video strictly paused: strictly plays/scrubs with user scroll
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.playsInline = true;
    video.pause();
    video.currentTime = 0.001;
  }, []);

  // Programmatic scroll to card hard stop
  const scrollToCard = useCallback((targetIndex) => {
    if (targetIndex < 0 || targetIndex >= total) return;
    if (!containerRef.current) return;

    const container = containerRef.current;
    const containerTop = container.offsetTop;
    const scrollableDistance = container.offsetHeight - window.innerHeight;
    // Hard stop position for each card is at (targetIndex + 0.82) / total
    const targetY = containerTop + ((targetIndex + 0.82) / total) * scrollableDistance;

    window.scrollTo({
      top: Math.round(targetY),
      behavior: 'smooth'
    });
  }, [total]);

  const handlePrev = useCallback(() => {
    if (activeIndex > 0) {
      scrollToCard(activeIndex - 1);
    }
  }, [activeIndex, scrollToCard]);

  const handleNext = useCallback(() => {
    if (activeIndex < total - 1) {
      scrollToCard(activeIndex + 1);
    }
  }, [activeIndex, total, scrollToCard]);

  // GSAP ScrollTrigger: Direct Scroll-Driven Scrubbing (Zero Snapping Hijack)
  // 1. User scrolls -> Video plays through that service's scene smoothly to the end
  // 2. Video hits scene completion -> Hard stops, and the card pops up
  // 3. User scrolls again -> Previous card feeds out, next video scene plays, hard stops, and next card pops up
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    ScrollTrigger.refresh();

    let lastIndex = -1;
    const ctx = gsap.context(() => {
      const stepSize = 1 / total;

      const trigger = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.1, // Smooth direct response without snapping hijack
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(1, self.progress));
          const stepIndex = Math.min(total - 1, Math.max(0, Math.floor(p / stepSize)));
          const localProgress = Math.min(1, Math.max(0, (p - stepIndex * stepSize) / stepSize)); // 0 to 1 inside current service

          const currentService = SERVICE_TIMESTAMPS[stepIndex];
          if (!currentService) return;

          // 1. VIDEO SCRUBBING:
          // In first 65% of the step, the video plays through that service's scene to completion!
          // In the remaining 35% of the step, the video HARD STOPS at the end of the scene!
          const video = videoRef.current;
          if (video && !isNaN(video.duration)) {
            let targetTime = currentService.start;
            if (localProgress < 0.65) {
              const playProgress = localProgress / 0.65;
              targetTime = currentService.start + playProgress * (currentService.end - currentService.start);
            } else {
              // Complete scene & hard stop at exact cut frame!
              targetTime = currentService.end;
            }

            if (Math.abs(video.currentTime - targetTime) > 0.02) {
              video.currentTime = targetTime;
            }
          }

          // 2. CARD POP-UP & DYNAMIC OVERLAY ANIMATION:
          // Overlay and card are 100% hidden while scene is playing so full-bleed video is 100% bright & unobstructed!
          // Overlay and card feed in together only as the video reaches completion and hard stops!
          let activeOverlayOpacity = 0;
          if (localProgress < 0.65) {
            activeOverlayOpacity = 0;
          } else if (localProgress < 0.75) {
            activeOverlayOpacity = (localProgress - 0.65) / 0.10;
          } else {
            activeOverlayOpacity = 1;
          }

          // If previous section card is feeding out, smooth previous overlay out
          if (localProgress < 0.12 && stepIndex > 0) {
            activeOverlayOpacity = Math.max(0, 1 - (localProgress / 0.12));
          }

          if (overlayRef.current) {
            overlayRef.current.style.opacity = String(activeOverlayOpacity);
          }

          const cards = cardElementsRef.current;
          cards.forEach((cardEl, i) => {
            if (!cardEl) return;

            if (i === stepIndex) {
              // Active service
              if (localProgress < 0.65) {
                // Video is actively playing; card is hidden
                cardEl.style.opacity = '0';
                cardEl.style.transform = 'translate3d(0, 24px, 0) scale(0.92)';
                cardEl.style.pointerEvents = 'none';
              } else if (localProgress < 0.75) {
                // Crisp pop-up animation as video reaches completion & hard stops
                const t = (localProgress - 0.65) / 0.10; // 0 to 1
                cardEl.style.opacity = String(t);
                cardEl.style.transform = `translate3d(0, ${(1 - t) * 20}px, 0) scale(${0.92 + 0.08 * t})`;
                cardEl.style.pointerEvents = 'none';
              } else {
                // Hard stop hold: Card is 100% popped up and interactive!
                cardEl.style.opacity = '1';
                cardEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
                cardEl.style.pointerEvents = 'auto';
              }
            } else if (i === stepIndex - 1 && localProgress < 0.12) {
              // Previous card feeds out cleanly as scroll moves to next section
              const t = localProgress / 0.12;
              cardEl.style.opacity = String(Math.max(0, 1 - t));
              cardEl.style.transform = `translate3d(0, ${-20 * t}px, 0) scale(${1 - 0.08 * t})`;
              cardEl.style.pointerEvents = 'none';
            } else {
              // All other cards completely hidden (zero ghosting, zero overlap)
              cardEl.style.opacity = '0';
              cardEl.style.transform = 'translate3d(0, 24px, 0) scale(0.92)';
              cardEl.style.pointerEvents = 'none';
            }
          });

          // 3. Update active index
          if (stepIndex !== lastIndex) {
            lastIndex = stepIndex;
            setActiveIndex(stepIndex);
          }
        }
      });
      scrollTriggerRef.current = trigger;
    }, container);

    return () => {
      ctx.revert();
    };
  }, [total]);

  // Keyboard navigation when section is in view
  useEffect(() => {
    const handleKeyDown = (e) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const inView = rect.top <= 100 && rect.bottom >= window.innerHeight - 100;
      if (!inView) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        if (activeIndexRef.current < total - 1) {
          e.preventDefault();
          scrollToCard(activeIndexRef.current + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        if (activeIndexRef.current > 0) {
          e.preventDefault();
          scrollToCard(activeIndexRef.current - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [total, scrollToCard]);

  const handleScrollToPricing = () => {
    const el = document.getElementById('pricing');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section 
      ref={containerRef}
      id="services" 
      className="relative w-full bg-espresso-950 text-champagne-100"
      style={{ height: '700vh' }}
    >
      {/* 
        Sticky Viewport Container:
        Stays pinned at top:0 for all 700vh of scroll distance.
      */}
      <div
        ref={stickyRef}
        className="sticky top-0 w-full h-screen flex flex-col justify-between pt-20 sm:pt-24 pb-4 sm:pb-6 px-4 sm:px-8 overflow-hidden z-20"
        style={{ height: '100svh' }}
      >
        {/* ============================================================== */}
        {/* 1. FULL-BLEED BACKGROUND VIDEO (Strictly Scrubbed on Scroll)   */}
        {/* ============================================================== */}
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <video
            ref={videoRef}
            src="/videos/services-master-reel.mp4"
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-center filter brightness-100 contrast-100 transition-none"
          />

          {/* 
            DYNAMIC DIMMER OVERLAY:
            Strictly controlled via ScrollTrigger RAF!
            Opacity = 0 while video plays (100% bright, pure video).
            Opacity fades in ONLY when the service card pops up at the hard stop.
          */}
          <div 
            ref={overlayRef}
            className="absolute inset-0 pointer-events-none z-10 transition-none"
            style={{ opacity: 0 }}
          >
            {/* Atelier vignette & subtle backdrop to ensure glass card text legibility */}
            <div className="absolute inset-0 bg-espresso-950/70 backdrop-blur-[2px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/40 to-espresso-950/70" />
            <div className="absolute inset-0 bg-gradient-to-r from-espresso-950/70 via-transparent to-espresso-950/70" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(16,8,5,0.85)_100%)]" />
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. HEADER & MINIMAL STEPPER CONTROLS                           */}
        {/* ============================================================== */}
        <div className="max-w-6xl mx-auto w-full relative z-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-champagne-500/20 pb-3">
            <div>
              <div className="flex items-center space-x-2 text-champagne-400 font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] mb-1">
                <Sparkles className="w-3 h-3 text-champagne-500" />
                <span>SALON ATELIER REPERTOIRE • PUNE</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-champagne-50 leading-tight drop-shadow-md">
                Salon <span className="italic font-normal gold-text-gradient">Highlights</span>
              </h2>
            </div>

            {/* Stepper Controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrev}
                disabled={activeIndex === 0}
                aria-label="Previous service"
                className={`p-2 rounded-full border transition-all ${
                  activeIndex === 0
                    ? 'border-champagne-500/20 text-champagne-500/30 cursor-not-allowed'
                    : 'border-champagne-500/40 text-champagne-300 hover:text-champagne-100 hover:border-champagne-400 bg-espresso-950/70 active:scale-95'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                disabled={activeIndex === total - 1}
                aria-label="Next service"
                className={`p-2 rounded-full border transition-all ${
                  activeIndex === total - 1
                    ? 'border-champagne-500/20 text-champagne-500/30 cursor-not-allowed'
                    : 'border-champagne-500/40 text-champagne-300 hover:text-champagne-100 hover:border-champagne-400 bg-espresso-950/70 active:scale-95'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. CENTER STAGE: 3D STACKED FLOATING TARIFF CARDS              */}
        {/* ============================================================== */}
        <div 
          className="relative w-full max-w-6xl mx-auto h-[62vh] sm:h-[66vh] my-auto flex items-center justify-center overflow-visible z-20"
          style={{ 
            perspective: '1600px',
            transformStyle: 'preserve-3d'
          }}
        >
          {clubbedServices.map((service, index) => (
            <FloatingTariffCard
              key={service.id}
              service={service}
              index={index}
              total={total}
              onSelectService={onSelectService}
              cardRefCallback={(el) => (cardElementsRef.current[index] = el)}
            />
          ))}
        </div>

        {/* ============================================================== */}
        {/* 4. BOTTOM SCRUBBER & LINK                                      */}
        {/* ============================================================== */}
        <div className="max-w-6xl mx-auto w-full relative z-20">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-champagne-500/20 pt-3">
            
            {/* 10 Indicator Dots with Service Name */}
            <div className="flex items-center space-x-1.5 sm:space-x-2">
              {clubbedServices.map((_, i) => (
                <button
                  key={i}
                  onClick={() => scrollToCard(i)}
                  aria-label={`Jump to service ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === activeIndex
                      ? 'w-7 sm:w-9 bg-champagne-400'
                      : 'w-2 sm:w-3 bg-champagne-500/40 hover:bg-champagne-500/70'
                  }`}
                />
              ))}
              <span className="font-mono text-[10px] text-champagne-300/80 ml-2 hidden sm:inline">
                {clubbedServices[activeIndex]?.title} • Scroll to traverse atelier film
              </span>
            </div>

            {/* Bottom Link to Full Printed Rate Card */}
            <button
              onClick={handleScrollToPricing}
              className="text-[11px] font-mono uppercase tracking-widest text-champagne-400 hover:text-champagne-200 transition-colors inline-flex items-center space-x-1.5"
            >
              <span>Explore Complete 90-Service Tariff</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

          </div>
        </div>

      </div>
    </section>
  );
}
