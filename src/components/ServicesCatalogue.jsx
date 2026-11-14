import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Observer } from 'gsap/Observer';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, Calendar, ArrowRight, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, Observer);

// ============================================================================
// CONFIGURABLE STEP TIMESTAMPS (SECONDS)
// Checkpoint timestamps for each service scene in the master reel.
// Adjust exact pause frames here to fine-tune landing positions.
// ============================================================================
export const SERVICE_STEP_TIMESTAMPS = [
  { index: 0, start: 0.00, end: 1.15, name: "Ladies' Haircut & Blowdry" },
  { index: 1, start: 1.15, end: 2.08, name: "Creative Director Bhumika Signature" },
  { index: 2, start: 2.08, end: 3.40, name: "Color Classics & French Balayage" },
  { index: 3, start: 3.40, end: 4.80, name: "Nashi Spa & Restorative Treatments" },
  { index: 4, start: 4.80, end: 5.80, name: "Advanced Skin & Clinical Facials" },
  { index: 5, start: 5.80, end: 6.80, name: "Therapeutic Massages & Reflexology" },
  { index: 6, start: 6.80, end: 7.90, name: "Pedilogix & Bombini Nail Rituals" },
  { index: 7, start: 7.90, end: 8.90, name: "Male Grooming Concept" },
  { index: 8, start: 8.90, end: 10.00, name: "Italian RICA & Peel-Off Waxing" },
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

  const isEven = index % 2 === 0;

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
        transform: 'translate3d(0, 24px, 0)',
        pointerEvents: 'none'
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
 * Pinned Step-Driven State Machine Services Section
 * - Zero-Jitter discrete step playback (T0 -> T1 -> T2 ... TN)
 * - Zero empty scroll zones: full 100vh viewport
 * - Minimal vertical step indicator with click-to-jump
 * - Bidirectional 60fps seek with GOP=1 I-frame reel
 */
export default function ServicesCatalogue({ onSelectService }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const cardElementsRef = useRef([]);

  const clubbedServices = STUDIO_CONFIG.clubbedServices || [];
  const total = clubbedServices.length;

  // Active step state
  const [activeStep, setActiveStep] = useState(0);
  const activeStepRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const hasEnteredRef = useRef(false);
  const isObserverActiveRef = useRef(false);
  const observerInstanceRef = useRef(null);
  const currentTweenRef = useRef(null);
  const videoProxyRef = useRef({ time: 0 });

  // Preload Flow reel as local Blob URL for zero-latency seeking
  useEffect(() => {
    let isCancelled = false;
    let objectUrl = null;

    fetch('/videos/services-master-reel.mp4')
      .then((res) => {
        if (!res.ok) throw new Error('Video fetch response not ok');
        return res.blob();
      })
      .then((blob) => {
        if (isCancelled) return;
        objectUrl = URL.createObjectURL(blob);
        if (videoRef.current) {
          videoRef.current.src = objectUrl;
          videoRef.current.load();
        }
      })
      .catch((err) => {
        console.warn('Preload fallback to direct file URL:', err);
      });

    return () => {
      isCancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // Sync activeStepRef with activeStep state
  useEffect(() => {
    activeStepRef.current = activeStep;
  }, [activeStep]);

  // Initial video setup: paused at 0.00s
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.playsInline = true;
    video.pause();
    video.currentTime = 0.00;
  }, []);

  /**
   * Central Step-by-Step Transition Controller
   * Tweens video from fromTime to toTime at 60fps, dims overlay during motion,
   * and slides in the new card during the final 0.3s of segment landing.
   */
  const transitionToStep = useCallback((targetStep, isInitial = false) => {
    if (targetStep < 0 || targetStep >= total) return;
    if (isTransitioningRef.current && !isInitial) return;

    const fromStep = activeStepRef.current;
    const isForward = targetStep >= fromStep;
    const video = videoRef.current;
    if (!video) return;

    isTransitioningRef.current = true;
    activeStepRef.current = targetStep;
    setActiveStep(targetStep);

    const targetTime = SERVICE_STEP_TIMESTAMPS[targetStep].end;
    const startTime = isInitial ? 0.00 : video.currentTime;
    videoProxyRef.current.time = startTime;

    // Support prefers-reduced-motion
    const prefersReducedMotion = typeof window !== 'undefined' && 
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      video.currentTime = targetTime;
      cardElementsRef.current.forEach((el, idx) => {
        if (!el) return;
        if (idx === targetStep) {
          gsap.set(el, { opacity: 1, y: 0, pointerEvents: 'auto' });
        } else {
          gsap.set(el, { opacity: 0, y: 24, pointerEvents: 'none' });
        }
      });
      if (overlayRef.current) gsap.set(overlayRef.current, { opacity: 1 });
      isTransitioningRef.current = false;
      return;
    }

    if (currentTweenRef.current) {
      currentTweenRef.current.kill();
    }

    const duration = isInitial ? 1.05 : 0.95;
    const exitDuration = 0.22;
    const enterDuration = 0.32;
    const enterStartTime = duration - enterDuration;

    const tl = gsap.timeline({
      onComplete: () => {
        video.currentTime = targetTime;
        isTransitioningRef.current = false;
      }
    });

    currentTweenRef.current = tl;

    // 1. Hide current card and fade overlay to 0 immediately (clean, bright video during motion)
    if (!isInitial && cardElementsRef.current[fromStep]) {
      tl.to(cardElementsRef.current[fromStep], {
        opacity: 0,
        y: isForward ? -20 : 20,
        duration: exitDuration,
        ease: "power2.in",
        onComplete: () => {
          if (cardElementsRef.current[fromStep]) {
            cardElementsRef.current[fromStep].style.pointerEvents = 'none';
          }
        }
      }, 0);
    }

    // 2. Clear dimmer overlay to pure 0 so video is 100% bright & crisp during movement
    if (overlayRef.current) {
      tl.to(overlayRef.current, {
        opacity: 0,
        duration: exitDuration,
        ease: "power2.out"
      }, 0);
    }

    // 3. Smooth time-tween of the video currentTime
    tl.to(videoProxyRef.current, {
      time: targetTime,
      duration: duration,
      ease: "power2.inOut",
      onUpdate: () => {
        if (video) {
          video.currentTime = videoProxyRef.current.time;
        }
      }
    }, 0);

    // 4. Final 0.3s as camera settles: Bring in target card & dimmer overlay together
    const targetCardEl = cardElementsRef.current[targetStep];
    if (targetCardEl) {
      gsap.set(targetCardEl, {
        opacity: 0,
        y: isForward ? 24 : -24,
        scale: 0.96
      });

      tl.to(targetCardEl, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: enterDuration,
        ease: "power2.out",
        onStart: () => {
          targetCardEl.style.pointerEvents = 'auto';
        }
      }, enterStartTime);
    }

    if (overlayRef.current) {
      tl.to(overlayRef.current, {
        opacity: 1,
        duration: enterDuration,
        ease: "power2.out"
      }, enterStartTime);
    }

    // Ensure all other inactive cards remain hidden
    cardElementsRef.current.forEach((el, idx) => {
      if (!el || idx === targetStep || (!isInitial && idx === fromStep)) return;
      gsap.set(el, { opacity: 0, y: 24, pointerEvents: 'none' });
    });

  }, [total]);

  // Exit Release Downward: Unpin & smoothly scroll to next section (#experiences)
  const exitToNextSection = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    if (observerInstanceRef.current) {
      observerInstanceRef.current.disable();
    }
    isObserverActiveRef.current = false;

    const nextSection = document.getElementById('experiences');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
    }

    setTimeout(() => {
      isTransitioningRef.current = false;
    }, 850);
  }, []);

  // Exit Release Upward: Unpin & smoothly return to previous section (#transformation)
  const exitToPrevSection = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    if (observerInstanceRef.current) {
      observerInstanceRef.current.disable();
    }
    isObserverActiveRef.current = false;

    const prevSection = document.getElementById('transformation');
    if (prevSection) {
      prevSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    setTimeout(() => {
      isTransitioningRef.current = false;
      hasEnteredRef.current = false;
    }, 850);
  }, []);

  // Central Gesture Dispatcher (Handles Wheel, Swipe, Keyboard, Stepper)
  const handleGesture = useCallback((direction) => {
    if (isTransitioningRef.current) return;
    const current = activeStepRef.current;

    if (direction === 'down') {
      if (current < total - 1) {
        transitionToStep(current + 1);
      } else {
        exitToNextSection();
      }
    } else if (direction === 'up') {
      if (current > 0) {
        transitionToStep(current - 1);
      } else {
        exitToPrevSection();
      }
    }
  }, [total, transitionToStep, exitToNextSection, exitToPrevSection]);

  // Snapping into Services to prevent half-and-half stranded views
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let snapTimeout = null;
    let isSnapping = false;

    const checkSnap = () => {
      if (isObserverActiveRef.current || isSnapping) return;
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;

      // If user scrolled down from Hero and Services is partially visible (between 10% and 80% in view)
      if (rect.top > 20 && rect.top < vh * 0.75) {
        isSnapping = true;
        clearTimeout(snapTimeout);
        window.scrollTo({ top: container.offsetTop, behavior: 'smooth' });
        snapTimeout = setTimeout(() => {
          isSnapping = false;
        }, 700);
      }
      // If user scrolled up from below and Services is partially in view
      else if (rect.bottom < vh - 20 && rect.bottom > vh * 0.25) {
        isSnapping = true;
        clearTimeout(snapTimeout);
        window.scrollTo({ top: container.offsetTop, behavior: 'smooth' });
        snapTimeout = setTimeout(() => {
          isSnapping = false;
        }, 700);
      }
    };

    window.addEventListener('scroll', checkSnap, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkSnap);
      if (snapTimeout) clearTimeout(snapTimeout);
    };
  }, []);

  // ScrollTrigger: Detect when Services section enters viewport & activate state machine
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    ScrollTrigger.refresh();

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom top",
      onEnter: () => {
        if (isObserverActiveRef.current) return;
        window.scrollTo({ top: container.offsetTop, behavior: 'auto' });
        isObserverActiveRef.current = true;
        if (observerInstanceRef.current) {
          observerInstanceRef.current.enable();
        }

        // State 0: Auto-play Step 1 (0.0s -> T1) upon entering
        if (!hasEnteredRef.current) {
          hasEnteredRef.current = true;
          transitionToStep(0, true);
        }
      },
      onEnterBack: () => {
        if (isObserverActiveRef.current) return;
        window.scrollTo({ top: container.offsetTop, behavior: 'auto' });
        isObserverActiveRef.current = true;
        if (observerInstanceRef.current) {
          observerInstanceRef.current.enable();
        }
        // Restore final step when scrolling back up
        transitionToStep(total - 1);
      }
    });

    // Initial check: if already at or inside section on mount
    const rect = container.getBoundingClientRect();
    if (rect.top <= 50 && rect.bottom >= window.innerHeight * 0.5) {
      isObserverActiveRef.current = true;
      if (observerInstanceRef.current) {
        observerInstanceRef.current.enable();
      }
      if (!hasEnteredRef.current) {
        hasEnteredRef.current = true;
        transitionToStep(0, true);
      }
    }

    return () => {
      trigger.kill();
    };
  }, [total, transitionToStep]);

  // GSAP Observer & Native Wheel / Touch Gesture Interceptor
  useEffect(() => {
    const obs = Observer.create({
      target: window,
      type: "wheel,touch,pointer",
      wheelSpeed: -1,
      tolerance: 15,
      preventDefault: false,
      onDown: () => {
        if (!isObserverActiveRef.current) return;
        handleGesture('down');
      },
      onUp: () => {
        if (!isObserverActiveRef.current) return;
        handleGesture('up');
      }
    });

    obs.disable();
    observerInstanceRef.current = obs;

    // Strict wheel preventDefault to lock native scrolling while inside state machine
    const onWheel = (e) => {
      if (isObserverActiveRef.current) {
        if (e.cancelable) e.preventDefault();
        if (Math.abs(e.deltaY) > 8) {
          if (e.deltaY > 0) {
            handleGesture('down');
          } else {
            handleGesture('up');
          }
        }
      }
    };

    // Mobile vertical touch-swipe thresholds (delta > 40px)
    let touchStartY = 0;
    let isTouchActive = false;

    const onTouchStart = (e) => {
      if (!isObserverActiveRef.current) return;
      touchStartY = e.touches[0].clientY;
      isTouchActive = true;
    };

    const onTouchMove = (e) => {
      if (!isObserverActiveRef.current || !isTouchActive) return;
      const currentY = e.touches[0].clientY;
      const deltaY = currentY - touchStartY;
      if (Math.abs(deltaY) > 5 && e.cancelable) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e) => {
      if (!isObserverActiveRef.current || !isTouchActive) return;
      isTouchActive = false;
      const endY = e.changedTouches[0].clientY;
      const deltaY = endY - touchStartY;

      if (Math.abs(deltaY) >= 40) {
        if (deltaY < 0) {
          handleGesture('down');
        } else {
          handleGesture('up');
        }
      }
    };

    // Keyboard navigation (Arrow keys / PageUp / PageDown)
    const onKeyDown = (e) => {
      if (!isObserverActiveRef.current) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleGesture('down');
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handleGesture('up');
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      obs.kill();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleGesture]);

  const handleScrollToPricing = () => {
    if (observerInstanceRef.current) {
      observerInstanceRef.current.disable();
    }
    isObserverActiveRef.current = false;
    const el = document.getElementById('pricing');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section 
      ref={containerRef}
      id="services" 
      className="relative w-full h-screen min-h-[600px] bg-espresso-950 text-champagne-100 overflow-hidden select-none"
      style={{ height: '100svh' }}
    >
      {/* Viewport Container */}
      <div className="relative w-full h-full flex flex-col justify-between pt-20 sm:pt-24 pb-4 sm:pb-6 px-4 sm:px-8 overflow-hidden z-20">
        
        {/* ============================================================== */}
        {/* 1. FULL-BLEED BACKGROUND VIDEO (Native Hardware 60fps Playback)*/}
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
            Opacity = 0 during segment playback (clean, bright video).
            Opacity = 1 during hard stop to frame the glass tariff card.
          */}
          <div 
            ref={overlayRef}
            className="absolute inset-0 pointer-events-none z-10 transition-none"
            style={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-espresso-950/70 backdrop-blur-[2px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/40 to-espresso-950/70" />
            <div className="absolute inset-0 bg-gradient-to-r from-espresso-950/70 via-transparent to-espresso-950/70" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(16,8,5,0.85)_100%)]" />
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. HEADER & STEPPER CONTROLS                                   */}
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
                onClick={() => handleGesture('up')}
                disabled={activeStep === 0}
                aria-label="Previous service"
                className={`p-2 rounded-full border transition-all ${
                  activeStep === 0
                    ? 'border-champagne-500/20 text-champagne-500/30 cursor-not-allowed'
                    : 'border-champagne-500/40 text-champagne-300 hover:text-champagne-100 hover:border-champagne-400 bg-espresso-950/70 active:scale-95'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Step Badge */}
              <span className="px-3 py-1 rounded-full text-xs font-mono tracking-widest bg-espresso-900/80 border border-champagne-500/30 text-champagne-200">
                STEP {String(activeStep + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>

              <button
                onClick={() => handleGesture('down')}
                disabled={activeStep === total - 1}
                aria-label="Next service"
                className={`p-2 rounded-full border transition-all ${
                  activeStep === total - 1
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
        {/* 3. CENTER STAGE: 3D FLOATING TARIFF CARDS                      */}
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
        {/* 4. BOTTOM BAR: HORIZONTAL DOTS & PRICING LINK                  */}
        {/* ============================================================== */}
        <div className="max-w-6xl mx-auto w-full relative z-20">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-champagne-500/20 pt-3">
            
            {/* Horizontal Indicators */}
            <div className="flex items-center space-x-1.5 sm:space-x-2">
              {clubbedServices.map((srv, i) => (
                <button
                  key={i}
                  onClick={() => transitionToStep(i)}
                  aria-label={`Jump to service ${i + 1}: ${srv.title}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === activeStep
                      ? 'w-7 sm:w-9 bg-champagne-400'
                      : 'w-2 sm:w-3 bg-champagne-500/40 hover:bg-champagne-500/70'
                  }`}
                />
              ))}
              <span className="font-mono text-[10px] text-champagne-300/80 ml-2 hidden sm:inline">
                {clubbedServices[activeStep]?.title} • Scroll to traverse atelier film
              </span>
            </div>

            {/* Bottom Link to Full Menu */}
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

      {/* ================================================================ */}
      {/* 5. MINIMAL LUXURY VERTICAL STEP INDICATOR (DESKTOP)              */}
      {/* ================================================================ */}
      <div className="hidden lg:flex fixed right-4 xl:right-8 top-1/2 -translate-y-1/2 z-30 flex-col items-center space-y-3 pointer-events-auto">
        <div className="font-mono text-[10px] tracking-[0.25em] text-champagne-300 font-semibold mb-1">
          <span>{String(activeStep + 1).padStart(2, '0')}</span>
          <span className="text-champagne-500/50 mx-0.5">/</span>
          <span className="text-champagne-400/60">{String(total).padStart(2, '0')}</span>
        </div>

        <div className="flex flex-col items-center space-y-2 py-1">
          {clubbedServices.map((srv, idx) => {
            const isActive = idx === activeStep;
            return (
              <button
                key={idx}
                onClick={() => transitionToStep(idx)}
                aria-label={`Jump to ${srv.title}`}
                className="group relative flex items-center justify-center p-1 focus:outline-none"
              >
                {/* Tooltip on Hover */}
                <span className="absolute right-6 px-2.5 py-1 rounded bg-espresso-950/95 border border-champagne-500/40 text-champagne-200 text-[10px] font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl z-50">
                  {srv.title}
                </span>

                {/* Vertical Bar / Dot */}
                <span 
                  className={`block rounded-full transition-all duration-300 ${
                    isActive 
                      ? 'w-1.5 h-6 bg-gradient-to-b from-champagne-300 to-champagne-500 shadow-[0_0_12px_rgba(212,175,55,0.85)]' 
                      : 'w-1.5 h-1.5 bg-champagne-500/30 group-hover:bg-champagne-400/80 group-hover:scale-150'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="text-[8px] font-mono uppercase tracking-[0.2em] text-champagne-400/50 [writing-mode:vertical-rl] rotate-180 pt-1">
          <span>SCROLL STEP</span>
        </div>
      </div>

    </section>
  );
}
