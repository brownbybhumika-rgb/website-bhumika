import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Calendar, ArrowRight, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// CONFIGURABLE STEP TIMESTAMPS (SECONDS)
// Checkpoint timestamps for each service scene in the master reel.
// Adjust exact pause frames here to fine-tune landing positions.
// ============================================================================
// Dimmer opacity held while the reel is moving between scenes.
// Deliberately NOT 0: fading the dimmer fully off and back on for every step
// reads as a hard brightness flash (very visible when stepping quickly), and it
// exposes the raw <video> at exactly the moment it is mid-seek and has no frame.
const OVERLAY_MOTION_OPACITY = 0.45;

// Reel is encoded at 24fps; seeks finer than one frame are wasted work that
// keeps the decoder in a permanent "seeking" state (readyState drops to 1).
const FRAME_DURATION = 1 / 24;

export const SERVICE_STEP_TIMESTAMPS = [
  { index: 0, start: 0.00, end: 1.15, name: "Ladies' Haircut & Blowdry" },
  { index: 1, start: 1.15, end: 2.08, name: "Creative Director Bhumika Signature" },
  { index: 2, start: 2.08, end: 3.40, name: "Color Classics & French Balayage" },
  { index: 3, start: 3.40, end: 4.80, name: "Nashi Spa & Restorative Treatments" },
  { index: 4, start: 4.80, end: 5.80, name: "Advanced Skin & Clinical Facials" },
  { index: 5, start: 5.80, end: 6.80, name: "Therapeutic Massages & Reflexology" },
  { index: 6, start: 6.80, end: 7.90, name: "Pedilogix & Bombini Nail Rituals" },
  { index: 7, start: 7.90, end: 8.90, name: "Male Grooming Concept" },
  { index: 8, start: 8.90, end: 9.92, name: "Italian RICA & Peel-Off Waxing" },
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
  const glareRef = useRef(null);
  const [showRates, setShowRates] = useState(true);

  // Specular glare is written straight to the DOM node: driving it through React
  // state re-rendered the entire card (and its backdrop-blur layers) on every
  // single mousemove event, which stutters on top of the playing reel.
  const handleMouseMove = (e) => {
    if (showRates) return;
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!card || !glare) return;

    const rect = card.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    glare.style.background = `radial-gradient(circle at ${xPct.toFixed(1)}% ${yPct.toFixed(1)}%, rgba(244, 238, 229, 0.22) 0%, rgba(198, 164, 119, 0.15) 35%, transparent 65%)`;
    glare.style.opacity = '0.5';
  };

  const handleMouseLeave = () => {
    if (glareRef.current) glareRef.current.style.opacity = '0';
  };

  return (
    <div
      ref={cardRefCallback}
      className="absolute inset-0 flex items-center justify-center p-3 sm:p-6 lg:p-8 select-none"
      style={{
        opacity: 0,
        // visibility (driven by GSAP autoAlpha) keeps the 8 inactive cards and
        // their backdrop-blur layers out of the compositor entirely.
        visibility: 'hidden',
        transform: 'translate3d(0, 36px, 0) scale3d(0.92, 0.92, 1)',
        pointerEvents: 'none'
      }}
    >
      <div 
        ref={cardRef}
        data-service-card="true"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="w-full max-w-lg lg:max-w-2xl relative will-change-transform"
        style={{ touchAction: 'pinch-zoom' }}
      >
        <div className="relative rounded-2xl sm:rounded-3xl p-5 sm:p-7 bg-espresso-950/85 backdrop-blur-2xl border border-champagne-500/40 shadow-[0_30px_70px_rgba(0,0,0,0.92)] hover:border-champagne-500/70 transition-all duration-300 overflow-hidden">
          
          {/* Specular Glare */}
          <div 
            ref={glareRef}
            className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300 rounded-3xl"
            style={{ opacity: 0 }}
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
          <div className="mt-3 pt-2.5 border-t border-champagne-500/10">
            <button
              type="button"
              onClick={() => setShowRates(!showRates)}
              className="text-[10px] font-mono uppercase tracking-widest text-champagne-400 hover:text-champagne-200 transition-colors flex items-center space-x-1"
            >
              <span>{showRates ? "Close Tariff Breakdown" : `View All ${service.services.length} Services & Rates`}</span>
              {showRates ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {showRates && (
              <div className="mt-2 space-y-1.5 max-h-28 sm:max-h-36 overflow-y-auto overscroll-contain pr-1">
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
  const isServicesActiveRef = useRef(false);
  const isExitingRef = useRef(false);
  const currentTweenRef = useRef(null);
  const videoProxyRef = useRef({ time: 0 });
  const entrySettleTimerRef = useRef(null);
  const hasPlayedIntroRef = useRef(false);
  const cardBoundsRef = useRef(null);
  const cardStageRef = useRef(null);

  const captureCardBounds = useCallback((step = activeStepRef.current) => {
    const wrapper = cardElementsRef.current[step];
    const card = wrapper?.querySelector('[data-service-card="true"]');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      cardBoundsRef.current = {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      };
    }
  }, []);

  // Preload the reel once as a local Blob URL for zero-latency seeking.
  //
  // The <video> element deliberately carries NO src attribute in JSX: having both
  // meant the same 10.8MB reel was fetched three times (attribute + fetch + the
  // load() after the swap), and swapping src on an element that already held
  // decoded frames reset it to HAVE_NOTHING — a visible blank flash mid-session.
  // Deferred until the section is actually near the viewport: fetching this
  // 7MB+ reel unconditionally on mount made it compete for bandwidth with the
  // hero video and every other above-the-fold asset loading at the same time.
  useEffect(() => {
    let isCancelled = false;
    let objectUrl = null;

    const loadReel = () => {
      fetch('/videos/services-master-reel.mp4')
        .then((res) => {
          if (!res.ok) throw new Error('Video fetch response not ok');
          return res.blob();
        })
        .then((blob) => {
          if (isCancelled) return;
          objectUrl = URL.createObjectURL(blob);
          const video = videoRef.current;
          if (!video) return;
          video.src = objectUrl;
          video.load();
        })
        .catch((err) => {
          console.warn('Reel blob preload failed, streaming directly instead:', err);
          const video = videoRef.current;
          if (video && !video.src) {
            video.src = '/videos/services-master-reel.mp4';
            video.load();
          }
        });
    };

    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') {
      loadReel();
      return () => {
        isCancelled = true;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          loadReel();
        }
      },
      { threshold: 0.05, rootMargin: '0px' }
    );
    observer.observe(container);

    return () => {
      isCancelled = true;
      observer.disconnect();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  /**
   * Take or release the section lock.
   *
   * touch-action matters as much as the ref here. On a real phone, the first
   * touchmove that the compositor decides is a scroll makes every following
   * touchmove non-cancelable, so preventDefault() silently stops working and the
   * page scrolls away mid-gesture. Desktop wheel emulation in DevTools never hits
   * that path, which is why the steps worked in the browser but not on a phone.
   * Declaring the section unpannable keeps the compositor out of it, so the
   * touchmove events stay cancelable for as long as we hold the lock.
   * 'pinch-zoom' is used rather than 'none' so zooming still works.
   */
  const setSectionLocked = useCallback((locked) => {
    isServicesActiveRef.current = locked;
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
   * Frame-quantised seek. The reel is 24fps all-intra, so writing currentTime at
   * 60Hz issued ~2.5 seeks per displayed frame; the decoder never settled and
   * readyState kept dropping to HAVE_METADATA, which is what made the picture
   * shimmer while stepping. Skipping sub-frame writes removes that entirely.
   */
  const seekVideo = useCallback((video, time) => {
    if (!video) return;
    if (Math.abs(video.currentTime - time) < FRAME_DURATION) return;
    video.currentTime = time;
  }, []);

  /**
   * Snap straight to a step with no animation (used on re-entry and on
   * prefers-reduced-motion). No overlay fade, so no brightness flash.
   */
  const settleOnStep = useCallback((step) => {
    const video = videoRef.current;
    if (video) {
      const t = SERVICE_STEP_TIMESTAMPS[step].end;
      videoProxyRef.current.time = t;
      seekVideo(video, t);
    }

    cardElementsRef.current.forEach((el, idx) => {
      if (!el) return;
      if (idx === step) {
        gsap.set(el, { autoAlpha: 1, y: 0, scale: 1, pointerEvents: 'auto' });
      } else {
        gsap.set(el, { autoAlpha: 0, y: 36, scale: 0.90, pointerEvents: 'none' });
      }
    });

    if (overlayRef.current) gsap.set(overlayRef.current, { opacity: 1 });
    requestAnimationFrame(() => captureCardBounds(step));
  }, [seekVideo, captureCardBounds]);

  /**
   * Central Step-by-Step Transition Controller
   * Tweens video from fromTime to toTime, dims (never blanks) the overlay during
   * motion, and slides in the new card as the segment lands.
   */
  const transitionToStep = useCallback((targetStep, isInitial = false) => {
    if (targetStep < 0 || targetStep >= total) return;
    if (isTransitioningRef.current && !isInitial) return;

    const fromStep = activeStepRef.current;
    captureCardBounds(fromStep);

    // Re-requesting the step that is already on screen used to run an exit tween
    // and an enter tween against the SAME element while fading the dimmer fully
    // out and back in — a full-screen flash for no visual change. This happened
    // on every dot click of the active step and on every scroll-up re-entry.
    if (!isInitial && targetStep === fromStep) {
      settleOnStep(targetStep);
      return;
    }

    const isForward = targetStep > fromStep;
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
      settleOnStep(targetStep);
      isTransitioningRef.current = false;
      return;
    }

    if (currentTweenRef.current) {
      currentTweenRef.current.kill();
    }

    const duration = isInitial ? 1.05 : 0.95;
    const exitDuration = 0.28;
    const enterDuration = 0.42;
    const enterStartTime = duration - enterDuration;

    const tl = gsap.timeline({
      onComplete: () => {
        seekVideo(video, targetTime);
        isTransitioningRef.current = false;
        captureCardBounds(targetStep);
      }
    });

    currentTweenRef.current = tl;

    // 1. Hide current card: smooth glide, subtle scale down & fade out
    if (!isInitial && cardElementsRef.current[fromStep]) {
      tl.to(cardElementsRef.current[fromStep], {
        autoAlpha: 0,
        y: isForward ? -32 : 32,
        scale: 0.92,
        duration: exitDuration,
        ease: "power2.inOut",
        onComplete: () => {
          if (cardElementsRef.current[fromStep]) {
            cardElementsRef.current[fromStep].style.pointerEvents = 'none';
          }
        }
      }, 0);
    }

    // 2. Lift the dimmer so the reel reads brighter while the camera moves —
    //    but only down to OVERLAY_MOTION_OPACITY. Taking it to 0 and back for
    //    every step is the brightness strobe that reads as flicker.
    if (overlayRef.current) {
      tl.to(overlayRef.current, {
        opacity: OVERLAY_MOTION_OPACITY,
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
        seekVideo(video, videoProxyRef.current.time);
      }
    }, 0);

    // 4. Final 0.42s as camera settles: bring in centered target card & dimmer
    const targetCardEl = cardElementsRef.current[targetStep];
    if (targetCardEl) {
      gsap.set(targetCardEl, {
        autoAlpha: 0,
        y: isForward ? 40 : -40,
        scale: 0.90
      });

      tl.to(targetCardEl, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: enterDuration,
        ease: "power3.out",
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
      gsap.set(el, { autoAlpha: 0, y: 36, scale: 0.90, pointerEvents: 'none' });
    });

  }, [total, settleOnStep, seekVideo]);

  /**
   * Rewind the whole section back to Service 01.
   * Used whenever the viewer has fully left Salon Highlights and comes back, so
   * the repertoire always reads from the top instead of resuming mid-list.
   *
   * `animate` replays the opening scrub (0.00s -> Service 01 landing frame) and
   * is used when arriving from above. Arriving from below it snaps instead: a
   * forward-playing scrub underneath an upward scroll gesture reads as a flash.
   */
  const resetToStart = useCallback((animate) => {
    const video = videoRef.current;

    if (currentTweenRef.current) {
      currentTweenRef.current.kill();
      currentTweenRef.current = null;
    }
    if (entrySettleTimerRef.current) {
      clearTimeout(entrySettleTimerRef.current);
      entrySettleTimerRef.current = null;
    }
    isTransitioningRef.current = false;
    activeStepRef.current = 0;
    setActiveStep(0);

    if (!animate) {
      settleOnStep(0);
      // Hold gestures off briefly. Arriving from below means the viewer is
      // mid-flick, and the momentum events left in that same gesture would
      // otherwise fire 'up' at step 0 and eject them straight to the hero —
      // skipping the section they were scrolling into.
      isTransitioningRef.current = true;
      entrySettleTimerRef.current = setTimeout(() => {
        entrySettleTimerRef.current = null;
        isTransitioningRef.current = false;
      }, 500);
      return;
    }

    // Park the reel on the opening frame and clear every card before replaying
    // the intro, so the scrub starts from a settled state rather than jumping
    // backwards mid-tween.
    if (video) {
      videoProxyRef.current.time = 0;
      seekVideo(video, 0);
    }
    cardElementsRef.current.forEach((el) => {
      if (el) gsap.set(el, { autoAlpha: 0, y: 36, scale: 0.90, pointerEvents: 'none' });
    });

    transitionToStep(0, true);
  }, [settleOnStep, seekVideo, transitionToStep]);

  // Exit Release Downward: Unpin & smoothly scroll to next section (#experiences)
  const exitToNextSection = useCallback(() => {
    if (isTransitioningRef.current || isExitingRef.current) return;
    isTransitioningRef.current = true;
    isExitingRef.current = true;
    setSectionLocked(false);

    const nextSection = document.getElementById('experiences');
    if (nextSection) {
      window.scrollTo({ top: nextSection.offsetTop, behavior: 'smooth' });
    } else {
      window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
    }

    setTimeout(() => {
      isTransitioningRef.current = false;
      isExitingRef.current = false;
    }, 950);
  }, [setSectionLocked]);

  // Exit Release Upward: Unpin & smoothly return to previous section (#transformation)
  const exitToPrevSection = useCallback(() => {
    if (isTransitioningRef.current || isExitingRef.current) return;
    isTransitioningRef.current = true;
    isExitingRef.current = true;
    setSectionLocked(false);

    const prevSection = document.getElementById('transformation');
    if (prevSection) {
      prevSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    setTimeout(() => {
      isTransitioningRef.current = false;
      isExitingRef.current = false;
      hasEnteredRef.current = false;
    }, 950);
  }, [setSectionLocked]);

  // Central Gesture Dispatcher (Handles Wheel, Swipe, Keyboard, Stepper)
  const handleGesture = useCallback((direction) => {
    if (isTransitioningRef.current || isExitingRef.current) return;
    const current = activeStepRef.current;

    const alignSectionViewport = () => {
      const container = containerRef.current;
      if (!container) return;
      if (Math.abs(window.scrollY - container.offsetTop) > 4) {
        window.scrollTo({ top: container.offsetTop, behavior: 'smooth' });
      }
    };

    if (direction === 'down') {
      if (current < total - 1) {
        alignSectionViewport();
        transitionToStep(current + 1);
      } else {
        exitToNextSection();
      }
    } else if (direction === 'up') {
      if (current > 0) {
        alignSectionViewport();
        transitionToStep(current - 1);
      } else {
        exitToPrevSection();
      }
    }
  }, [total, transitionToStep, exitToNextSection, exitToPrevSection]);

  // Listen for unlock events from external navigation (navbar / booking modal)
  useEffect(() => {
    const handleUnlock = () => {
      setSectionLocked(false);
      isExitingRef.current = true;
      setTimeout(() => {
        isExitingRef.current = false;
      }, 1000);
    };

    window.addEventListener('unlock-services-scroll', handleUnlock);
    window.addEventListener('reset-hero-transformation', handleUnlock);
    return () => {
      window.removeEventListener('unlock-services-scroll', handleUnlock);
      window.removeEventListener('reset-hero-transformation', handleUnlock);
    };
  }, [setSectionLocked]);

  // ScrollTrigger: Reset to Service 01 when entering section without locking page scroll
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    ScrollTrigger.refresh();

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top+=120",
      end: "bottom top+=120",
      onEnter: () => {
        setSectionLocked(true);
        if (!hasEnteredRef.current) {
          hasEnteredRef.current = true;
          const playIntro = !hasPlayedIntroRef.current;
          hasPlayedIntroRef.current = true;
          resetToStart(playIntro);
        }
      },
      onEnterBack: () => {
        setSectionLocked(true);
        if (!hasEnteredRef.current) {
          hasEnteredRef.current = true;
          hasPlayedIntroRef.current = true;
          resetToStart(false);
        }
      },
      onLeave: () => {
        setSectionLocked(false);
        hasEnteredRef.current = false;
      },
      onLeaveBack: () => {
        setSectionLocked(false);
        hasEnteredRef.current = false;
      }
    });

    const rect = container.getBoundingClientRect();
    if (rect.top <= 120 && rect.bottom >= window.innerHeight * 0.4) {
      setSectionLocked(true);
      if (!hasEnteredRef.current) {
        hasEnteredRef.current = true;
        hasPlayedIntroRef.current = true;
        resetToStart(true);
      }
    }

    return () => {
      trigger.kill();
      if (entrySettleTimerRef.current) {
        clearTimeout(entrySettleTimerRef.current);
        entrySettleTimerRef.current = null;
      }
    };
  }, [total, resetToStart, setSectionLocked]);

  // Native Gesture Interceptor: Only step cards when scrolling/swiping ON the card;
  // scrolling outside the card scrolls the page normally so visitors can skip anytime.
  useEffect(() => {
    const isCardTarget = (target) =>
      Boolean(target && target.closest && target.closest('[data-service-card="true"]'));

    const isOverCardZone = (target, point) => {
      if (isCardTarget(target)) {
        captureCardBounds(activeStepRef.current);
        return true;
      }
      const x = point?.clientX;
      const y = point?.clientY;
      if (typeof x === 'number' && typeof y === 'number') {
        const b = cardBoundsRef.current;
        if (b && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) {
          return true;
        }
        // Fallback during active crossfade transitions or before first settle
        if (isTransitioningRef.current && cardStageRef.current) {
          const s = cardStageRef.current.getBoundingClientRect();
          const maxCardW = window.innerWidth >= 1024 ? 672 : 512;
          const cardW = Math.min(s.width, maxCardW);
          const left = s.left + (s.width - cardW) / 2;
          const right = left + cardW;
          if (x >= left && x <= right && y >= s.top && y <= s.bottom) {
            return true;
          }
        }
      }
      return false;
    };

    const isSectionCenteredInView = () => {
      const container = containerRef.current;
      if (!container) return false;
      const rect = container.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;
    };

    const onWheel = (e) => {
      if (isExitingRef.current || !isSectionCenteredInView()) return;
      if (!isOverCardZone(e.target, e)) return; // Outside card: allow normal page scroll

      // Keep wheel locked while cards are crossfading (during the visibility:hidden gap
      // between outgoing and incoming cards, e.target falls through to the section).
      if (isTransitioningRef.current) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      const isScrollingDown = e.deltaY > 0;
      const isScrollingUp = e.deltaY < 0;

      // Only let inner rates list scroll when it can actually move in this direction;
      // overscroll-contain prevents scroll-chaining to the page, and once at top/bottom
      // we fall through to step cards without moving the page.
      const scrollableRates = e.target && e.target.closest ? e.target.closest('.overflow-y-auto') : null;
      if (scrollableRates && scrollableRates.scrollHeight > scrollableRates.clientHeight + 2) {
        const canScrollDown =
          isScrollingDown &&
          scrollableRates.scrollTop + scrollableRates.clientHeight < scrollableRates.scrollHeight - 2;
        const canScrollUp = isScrollingUp && scrollableRates.scrollTop > 2;
        if (canScrollDown || canScrollUp) {
          return;
        }
      }

      if (e.cancelable) e.preventDefault();

      if (Math.abs(e.deltaY) > 8) {
        handleGesture(isScrollingDown ? 'down' : 'up');
      }
    };

    let touchStartY = 0;
    let touchPrevY = 0;
    let isTouchActive = false;
    let scrollerEl = null;

    const onTouchStart = (e) => {
      if (isExitingRef.current || !isSectionCenteredInView()) return;
      const touch = e.touches[0];
      if (!isOverCardZone(e.target, touch)) return; // Outside card: allow normal page swipe

      touchStartY = touch.clientY;
      touchPrevY = touchStartY;
      isTouchActive = true;
      const candidateScroller = e.target && e.target.closest
        ? e.target.closest('.overflow-y-auto')
        : null;
      scrollerEl = candidateScroller && candidateScroller.scrollHeight > candidateScroller.clientHeight + 2
        ? candidateScroller
        : null;
    };

    const onTouchMove = (e) => {
      if (!isTouchActive || isExitingRef.current) return;

      const currentY = e.touches[0].clientY;

      if (scrollerEl) {
        scrollerEl.scrollTop += touchPrevY - currentY;
        touchPrevY = currentY;
        if (e.cancelable) e.preventDefault();
        return;
      }

      touchPrevY = currentY;
      if (Math.abs(currentY - touchStartY) > 5 && e.cancelable) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e) => {
      if (!isTouchActive || isExitingRef.current) return;
      isTouchActive = false;

      if (scrollerEl) {
        scrollerEl = null;
        return;
      }

      const endY = e.changedTouches[0].clientY;
      const deltaY = endY - touchStartY;

      if (Math.abs(deltaY) >= 35) {
        handleGesture(deltaY < 0 ? 'down' : 'up');
      }
    };

    const onKeyDown = (e) => {
      if (!isServicesActiveRef.current || isExitingRef.current) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleGesture('down');
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handleGesture('up');
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleGesture, total, captureCardBounds]);

  const handleScrollToPricing = () => {
    setSectionLocked(false);
    isExitingRef.current = true;
    const el = document.getElementById('pricing');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      isExitingRef.current = false;
    }, 1000);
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
          {/* src is assigned once from the preloaded Blob (see effect above) */}
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            poster="/images/hero-poster.jpg"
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
            style={{ opacity: 1 }}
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
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-champagne-50 leading-tight drop-shadow-md">
                Salon <span className="italic font-normal gold-text-gradient">Highlights</span>
              </h2>
            </div>

            {/* Stepper Controls + Skip */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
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

              <button
                type="button"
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

              <button
                type="button"
                onClick={exitToNextSection}
                className="px-3.5 py-2 rounded-full border border-champagne-500/35 bg-espresso-950/70 hover:bg-champagne-500/15 hover:border-champagne-400 text-champagne-200 text-[10px] font-mono uppercase tracking-[0.2em] flex items-center space-x-1 transition-all"
              >
                <span>Skip</span>
                <ChevronDown className="w-3.5 h-3.5 text-champagne-400" />
              </button>
            </div>

          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. CENTER STAGE: 3D FLOATING TARIFF CARDS                      */}
        {/* ============================================================== */}
        <div
          ref={cardStageRef}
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
                {clubbedServices[activeStep]?.title} • Scroll on card to explore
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

    </section>
  );
}
