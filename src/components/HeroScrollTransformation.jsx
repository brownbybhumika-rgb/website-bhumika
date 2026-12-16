import React, { Suspense, lazy, useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { ArrowDown, Calendar, Sparkles, Play, Pause, RotateCcw } from 'lucide-react';

// Deferred: three.js is ~450KB and purely decorative ambient polish behind the
// hero video, so it shouldn't block first paint of the actual hero content.
const AmbientCanvas3D = lazy(() => import('./AmbientCanvas3D'));

gsap.registerPlugin(ScrollTrigger);

// Stage content configuration (static to avoid recreation on render)
const STAGE_DATA = [
  {
    stageNumber: "01",
    kicker: "STAGE 01 — THE RAW CANVAS",
    title: "Natural Grace",
    subtitle: "An Indian woman seated in our Deccan Gymkhana salon atelier awaiting her couture transformation.",
    tag: "Salon Arrival • Natural Canvas",
    startTime: 0.1
  },
  {
    stageNumber: "02",
    kicker: "STAGE 02 — HAUTE MAKEUP ARTISTRY",
    title: "The Art of Detail",
    subtitle: "Precision eye contouring, delicate brushwork, defined liner, and radiant complexion sculpting.",
    tag: "Haute Makeup • Sculpted Glow",
    startTime: 2.8
  },
  {
    stageNumber: "03",
    kicker: "STAGE 03 — ROYAL VEIL DRAPING",
    title: "The Royal Veil",
    subtitle: "Delicate sheer crimson embroidered veil draping, heirloom maang tikka, and heritage bridal jewelry.",
    tag: "Veil Draping • Heritage Jewels",
    startTime: 5.8
  },
  {
    stageNumber: "04",
    kicker: "STAGE 04 — SIGNATURE METAMORPHOSIS",
    title: "The Bridal Reveal",
    subtitle: "Beauty, crafted around you. The final royal bride revealed in full bridal lehenga and glowing elegance.",
    tag: "Goodluck Chowk, FC Road, Pune",
    startTime: 8.2
  }
];

/**
 * Full-Screen Cinematic Hero Transformation
 * - Continuous smooth 60fps single-run playback on landing (no freezing, no decoder seeking stalls)
 * - Stage progression dynamically synchronized with the playing film
 * - When video finishes playing, automatically and cinematically transitions user to next section (#about)
 * - Once played, video does NOT play again unless user actively returns to hero section or clicks replay
 * - Natural unforced scroll: zero hard locks or aggressive pinning traps
 * - Interactive stage steppers & play/pause toggle
 * - Full viewport bleed (100vw x 100svh) with subtle cinematic parallax depth
 */
export default function HeroScrollTransformation({ onBookClick, onExploreServices }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  // States
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showAmbientCanvas, setShowAmbientCanvas] = useState(false);

  const hasTriggeredTransitionRef = useRef(false);
  const wasScrolledDownRef = useRef(false);

  // Defer the three.js ambient canvas until the hero video has buffered enough
  // to start playing (or after a fallback delay) so its ~450KB chunk doesn't
  // compete with the hero video on slower connections.
  useEffect(() => {
    const video = videoRef.current;
    let fallbackId = null;
    const enable = () => setShowAmbientCanvas(true);

    if (video && video.readyState >= 3) {
      enable();
      return undefined;
    }

    if (video) {
      video.addEventListener('canplay', enable, { once: true });
    }
    fallbackId = setTimeout(enable, 6000);

    return () => {
      if (video) video.removeEventListener('canplay', enable);
      if (fallbackId) clearTimeout(fallbackId);
    };
  }, []);

  // Determine stage from video timestamp
  const getStageFromTime = useCallback((time) => {
    if (time < 2.5) return 0;
    if (time < 5.5) return 1;
    if (time < 8.0) return 2;
    return 3;
  }, []);

  // Handle video completion and cinematic auto-transition to next section
  const handleTransformationComplete = useCallback(() => {
    if (hasTriggeredTransitionRef.current) return;
    hasTriggeredTransitionRef.current = true;
    setHasCompleted(true);
    setIsPlaying(false);

    // Pause video at final royal reveal frame
    if (videoRef.current) {
      videoRef.current.pause();
    }

    // Only auto-transition if user is still in the hero section (has not scrolled away manually)
    if (window.scrollY < 200) {
      setIsTransitioning(true);

      // Graceful pause on final royal bride reveal, then glide down to Services (Salon Highlights)
      setTimeout(() => {
        const servicesSection = document.getElementById('services');
        if (servicesSection) {
          servicesSection.scrollIntoView({ behavior: 'smooth' });
        }
        setTimeout(() => {
          setIsTransitioning(false);
        }, 1300);
      }, 750);
    }
  }, []);

  // Initialize and start continuous video playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.volume = 0;
    video.playsInline = true;
    video.loop = false; // Play through transformation once, then auto-transition to Services

    // Start video playback immediately on landing
    const startPlayback = () => {
      if (hasTriggeredTransitionRef.current) return;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Autoplay fallback: muted retry
            video.muted = true;
            video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          });
      }
    };

    // Synchronize stages and live progress with video time
    const handleTimeUpdate = () => {
      if (!video) return;
      const time = video.currentTime;
      const dur = video.duration || 9.96;
      setPlaybackProgress(time / dur);

      const stage = getStageFromTime(time);
      setActiveStageIndex(prev => (prev !== stage ? stage : prev));

      // Check if video reached final reveal (near end of 9.96s video)
      if (time >= dur - 0.25 && !hasTriggeredTransitionRef.current) {
        handleTransformationComplete();
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => handleTransformationComplete();

    video.addEventListener('loadeddata', startPlayback);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    if (video.readyState >= 2) {
      startPlayback();
    }

    return () => {
      video.removeEventListener('loadeddata', startPlayback);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [getStageFromTime, handleTransformationComplete]);

  // Pause video strictly when scrolled out of hero view,
  // and RESET video to Stage 01 when user scrolls back UP to the hero section
  useEffect(() => {
    const handleScroll = () => {
      const video = videoRef.current;
      if (!video) return;

      const heroHeight = window.innerHeight;
      const scrollY = window.scrollY;

      // 1. When user scrolls down past the hero section (> 60% of viewport)
      if (scrollY > heroHeight * 0.6) {
        wasScrolledDownRef.current = true;
        if (!video.paused) {
          video.pause();
          setIsPlaying(false);
        }
      } 
      // 2. When user scrolls back UP into the hero section (<= 100px from top)
      else if (scrollY <= 100 && wasScrolledDownRef.current) {
        wasScrolledDownRef.current = false;

        // Reset video to initial stage (t = 0, Stage 01 - The Raw Canvas)
        hasTriggeredTransitionRef.current = false;
        setHasCompleted(false);
        setIsTransitioning(false);
        setActiveStageIndex(0);
        setPlaybackProgress(0);

        video.currentTime = 0.001;
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => {
            video.muted = true;
            video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          });
      }
    };

    // Custom event to reset from navbar / logo click
    const handleResetHero = () => {
      const video = videoRef.current;
      if (!video) return;

      wasScrolledDownRef.current = false;
      hasTriggeredTransitionRef.current = false;
      setHasCompleted(false);
      setIsTransitioning(false);
      setActiveStageIndex(0);
      setPlaybackProgress(0);

      video.currentTime = 0.001;
      video.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('reset-hero-transformation', handleResetHero);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('reset-hero-transformation', handleResetHero);
    };
  }, []);

  // Subtle natural parallax on scroll (no hard forces, no sticky scroll hijacking)
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const ctx = gsap.context(() => {
      gsap.to(video, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.5
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Jump to specific transformation stage
  const handleJumpToStage = (idx) => {
    const video = videoRef.current;
    if (!video) return;

    hasTriggeredTransitionRef.current = false;
    setHasCompleted(false);

    const targetTime = STAGE_DATA[idx].startTime;
    video.currentTime = targetTime;
    video.play().then(() => setIsPlaying(true)).catch(() => {});
    setActiveStageIndex(idx);
  };

  // Toggle Play / Pause
  const handleTogglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      hasTriggeredTransitionRef.current = false;
      setHasCompleted(false);
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  // Replay transformation from beginning
  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;

    hasTriggeredTransitionRef.current = false;
    setHasCompleted(false);
    video.currentTime = 0.001;
    video.play().then(() => setIsPlaying(true)).catch(() => {});
    setActiveStageIndex(0);
  };

  const currentStage = STAGE_DATA[activeStageIndex] || STAGE_DATA[0];

  return (
    <>
      {/* Cinematic Transition Curtain to Services Section */}
      <div 
        className={`fixed inset-0 z-[100] transition-all duration-700 flex flex-col items-center justify-center bg-espresso-950/95 backdrop-blur-md ${
          isTransitioning ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Subtle golden optical flare sweep */}
        <div className="absolute inset-0 bg-gradient-to-tr from-champagne-500/10 via-warmIvory/5 to-transparent pointer-events-none" />
        
        <div className="text-center space-y-4 px-6 relative z-10 max-w-lg">
          <div className="flex items-center justify-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em]">
            <span className="w-2 h-2 rounded-full bg-champagne-400 inline-block animate-ping" />
            <span>THE BRIDAL REVEAL COMPLETE</span>
          </div>
          
          <h2 className="font-serif text-3xl sm:text-5xl text-warmIvory font-light italic leading-tight">
            Entering Salon Highlights
          </h2>
          
          <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.35em] text-champagne-300/80">
            Curated Services • Official Studio Tariff
          </p>

          <div className="pt-2 flex justify-center">
            <span className="w-12 h-px bg-gradient-to-r from-transparent via-champagne-400 to-transparent" />
          </div>
        </div>
      </div>

      <section 
        ref={sectionRef} 
        id="transformation"
        className="relative w-full h-screen h-[100svh] overflow-hidden select-none flex flex-col justify-end bg-espresso-950 text-champagne-100"
        aria-label="Full-Screen Cinematic Transformation Hero"
      >
        {/* ============================================================== */}
        {/* 1. FULL BLEED HERO BACKGROUND VIDEO (Continuous Smooth 60fps)  */}
        {/* ============================================================== */}
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden bg-espresso-950">
          <video
            ref={videoRef}
            className="w-full h-full object-cover object-[50%_18%] sm:object-[50%_25%] md:object-center filter brightness-[1.03] contrast-[1.04]"
            playsInline
            muted
            autoPlay
            preload="auto"
            poster="/images/hero-poster.jpg"
            tabIndex={-1}
            aria-label="Full screen cinematic transformation video"
          >
            <source src="/videos/hero-transformation-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
            <source src="/videos/hero-transformation.mp4" type="video/mp4" />
          </video>

          {/* Cinematic Vignettes & Shading */}
          {/* Top gradient for navbar readability */}
          <div className="absolute inset-x-0 top-0 h-36 sm:h-44 bg-gradient-to-b from-espresso-950/90 via-espresso-950/40 to-transparent pointer-events-none" />
          
          {/* Bottom gradient providing high-contrast readability for editorial text */}
          <div className="absolute inset-x-0 bottom-0 h-[48vh] sm:h-[44vh] bg-gradient-to-t from-espresso-950 via-espresso-950/85 to-transparent pointer-events-none" />

          {/* Soft lateral vignette to frame the woman */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(20,12,8,0.4)_100%)] pointer-events-none" />
        </div>

      {/* 2. AMBIENT THREE.JS 3D GOLD PARTICLES LAYER (mounted once idle, see above) */}
      {showAmbientCanvas && (
        <Suspense fallback={null}>
          <AmbientCanvas3D className="z-10" />
        </Suspense>
      )}

      {/* ============================================================== */}
      {/* 3. LOWER THIRD: EDITORIAL CAMPAIGN TYPOGRAPHY (Clear of Face)  */}
      {/* ============================================================== */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pb-6 sm:pb-10 flex flex-col justify-end">
        
        <div className="max-w-2xl">
          {/* Stage Tagline */}
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-[11px] sm:text-xs font-mono tracking-[0.3em] text-champagne-400 uppercase font-semibold">
              {currentStage.kicker}
            </span>
            <span className="h-px w-8 bg-champagne-500/40 inline-block" />
            <span className="text-[10px] sm:text-[11px] font-mono tracking-widest text-champagne-300/70 uppercase hidden sm:inline">
              {currentStage.tag}
            </span>
          </div>

          {/* Stage Title */}
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-warmIvory font-light tracking-tight leading-[1.08] mb-2 sm:mb-3 transition-all duration-500">
            {currentStage.title}
          </h1>

          {/* Poetic Stage Description */}
          <p className="text-xs sm:text-base text-champagne-200/90 font-light leading-relaxed max-w-xl mb-5 sm:mb-6 transition-all duration-500">
            {currentStage.subtitle}
          </p>

          {/* Stepper & Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-champagne-500/20">
            
            {/* Minimal 4-Stage Stepper Buttons + Play/Pause */}
            <div className="flex items-center space-x-3 sm:space-x-4">
              
              {/* Play / Pause toggle */}
              <button
                onClick={handleTogglePlayPause}
                className="p-1.5 rounded-full glass-panel text-champagne-300 hover:text-champagne-100 border border-champagne-500/30 transition-all"
                title={isPlaying ? "Pause Video" : "Play Video"}
                aria-label={isPlaying ? "Pause Video" : "Play Video"}
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 text-champagne-400" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-champagne-400 fill-champagne-400" />
                )}
              </button>

              {/* 4 Interactive Stage Pills */}
              {STAGE_DATA.map((st, idx) => (
                <button
                  key={st.stageNumber}
                  onClick={() => handleJumpToStage(idx)}
                  className="group py-1.5 focus:outline-none flex items-center space-x-1.5"
                  aria-label={`Jump to ${st.title}`}
                >
                  <span className={`text-[10px] sm:text-xs font-mono tracking-wider transition-colors ${
                    activeStageIndex === idx ? 'text-champagne-100 font-bold' : 'text-champagne-500/60 group-hover:text-champagne-300'
                  }`}>
                    {st.stageNumber}
                  </span>
                  <div className={`h-[2px] rounded-full transition-all duration-300 ${
                    activeStageIndex === idx 
                      ? 'w-8 sm:w-12 bg-champagne-400 shadow-sm shadow-champagne-500' 
                      : 'w-4 sm:w-6 bg-champagne-500/25 group-hover:bg-champagne-500/50'
                  }`} />
                </button>
              ))}

              {/* Replay button */}
              <button
                onClick={handleReplay}
                className="p-1.5 rounded-full text-champagne-400/70 hover:text-champagne-200 hover:bg-champagne-500/10 transition-all flex items-center space-x-1"
                title="Replay from start"
                aria-label="Replay transformation from start"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {hasCompleted && <span className="text-[10px] font-mono uppercase tracking-wider hidden md:inline">Replay</span>}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3">
              <button
                onClick={onExploreServices}
                className="px-4 sm:px-5 py-2 rounded-full text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] glass-panel text-champagne-200 hover:text-champagne-100 hover:border-champagne-500/60 transition-all backdrop-blur-md"
              >
                Explore Services
              </button>

              <button
                onClick={() => onBookClick(null, "Hair & Bridal")}
                className="px-5 sm:px-6 py-2 rounded-full text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all shadow-lg shadow-champagne-500/30 flex items-center space-x-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Appointment</span>
              </button>
            </div>

          </div>

        </div>

        {/* Live Transformation Film Progress Line */}
        <div className="w-full mt-4 h-[2px] bg-champagne-500/10 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-champagne-500 via-warmIvory to-champagne-400 transition-all duration-150"
            style={{ width: `${Math.min(100, Math.max(0, playbackProgress * 100))}%` }}
          />
        </div>

        {/* Bottom Edge Indicator - Unhurried Natural Scroll Guide */}
        <div className="w-full pt-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.25em] text-champagne-400/70">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-champagne-500 animate-pulse" />
            <span>CINEMATIC SALON TRANSFORMATION • GOODLUCK CHOWK</span>
          </div>

          <div 
            onClick={onExploreServices}
            className="flex items-center space-x-2 text-champagne-400 cursor-pointer hover:text-champagne-200 transition-colors"
          >
            <span className="hidden sm:inline">SCROLL TO EXPLORE STUDIO</span>
            <span className="animate-bounce inline-block">
              <ArrowDown className="w-3.5 h-3.5 text-champagne-500" />
            </span>
          </div>
        </div>

      </div>

    </section>
  </>
);
}
