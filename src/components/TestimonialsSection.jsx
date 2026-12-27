import React, { useCallback, useEffect, useRef, useState } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import {
  Star,
  ShieldCheck,
  Quote,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';

function getItemsPerView() {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

export default function TestimonialsSection() {
  const { testimonials } = STUDIO_CONFIG;

  const [liveData, setLiveData] = useState(null);
  const [itemsPerView, setItemsPerView] = useState(getItemsPerView);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isPointerPaused, setIsPointerPaused] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const isProgrammaticScrollRef = useRef(false);
  const scrollTimerRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/google-reviews', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.configured && Array.isArray(data.reviews) && data.reviews.length > 0) {
          setLiveData(data);
        }
      })
      .catch(() => {
        // Fallback silently to STUDIO_CONFIG.testimonials (e.g. local Vite dev or unconfigured)
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleResize = () => setItemsPerView(getItemsPerView());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => {
      if (e.matches) setIsAutoPlaying(false);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const rating = liveData?.rating || testimonials.googleRating;
  const reviewCount = liveData?.reviewCount || testimonials.googleReviewCount;
  const googlePlaceUrl = liveData?.googlePlaceUrl || testimonials.googlePlaceUrl;
  const displayedReviews = liveData?.reviews || testimonials.reviews;

  const visibleSlots = Math.min(itemsPerView, Math.max(1, displayedReviews.length));
  const maxStepIndex = Math.max(0, displayedReviews.length - visibleSlots);
  const stepCount = maxStepIndex + 1;
  const clampedActiveIndex = Math.min(activeIndex, maxStepIndex);

  const announceRange = useCallback(
    (index) => {
      const start = index + 1;
      const end = Math.min(displayedReviews.length, index + visibleSlots);
      setStatusMessage(
        visibleSlots > 1
          ? `Showing reviews ${start} to ${end} of ${displayedReviews.length}`
          : `Showing review ${start} of ${displayedReviews.length}`
      );
    },
    [displayedReviews.length, visibleSlots]
  );

  const scrollToStep = useCallback(
    (targetIndex, { announce = false } = {}) => {
      const clamped = Math.max(0, Math.min(targetIndex, maxStepIndex));
      setActiveIndex(clamped);
      if (announce) announceRange(clamped);

      const track = trackRef.current;
      const slide = slideRefs.current[clamped];
      if (!track || !slide) return;

      isProgrammaticScrollRef.current = true;
      window.clearTimeout(scrollTimerRef.current);
      track.scrollTo({ left: slide.offsetLeft });
      scrollTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 450);
    },
    [announceRange, maxStepIndex]
  );

  const handlePrev = () => {
    const nextIdx = clampedActiveIndex <= 0 ? maxStepIndex : clampedActiveIndex - 1;
    scrollToStep(nextIdx, { announce: true });
  };

  const handleNext = () => {
    const nextIdx = clampedActiveIndex >= maxStepIndex ? 0 : clampedActiveIndex + 1;
    scrollToStep(nextIdx, { announce: true });
  };

  // Gentle auto-advance across steps when unpaused and more than one screen of cards exists
  useEffect(() => {
    if (!isAutoPlaying || isPointerPaused || maxStepIndex === 0) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const nextIdx = prev >= maxStepIndex ? 0 : prev + 1;
        const track = trackRef.current;
        const slide = slideRefs.current[nextIdx];
        if (track && slide) {
          isProgrammaticScrollRef.current = true;
          window.clearTimeout(scrollTimerRef.current);
          track.scrollTo({ left: slide.offsetLeft });
          scrollTimerRef.current = window.setTimeout(() => {
            isProgrammaticScrollRef.current = false;
          }, 450);
        }
        return nextIdx;
      });
    }, 4500);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isPointerPaused, maxStepIndex]);

  useEffect(() => {
    return () => window.clearTimeout(scrollTimerRef.current);
  }, []);

  // Sync active dot when user swipes or scrolls the horizontal track manually
  const handleTrackScroll = () => {
    if (isProgrammaticScrollRef.current) return;
    const track = trackRef.current;
    if (!track || maxStepIndex === 0) return;

    const currentLeft = track.scrollLeft;
    let closestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i <= maxStepIndex; i += 1) {
      const slide = slideRefs.current[i];
      if (!slide) continue;
      const dist = Math.abs(slide.offsetLeft - currentLeft);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = i;
      }
    }

    if (closestIndex !== clampedActiveIndex) {
      setActiveIndex(closestIndex);
    }
  };

  return (
    <section
      id="testimonials"
      className="relative w-full py-24 sm:py-32 bg-espresso-900 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em] mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-champagne-500" />
            <span>CLIENT PERSPECTIVES</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-tight text-champagne-50">
            Authentic <span className="italic font-normal gold-text-gradient">Appraisal</span>
          </h2>

          {/* Google Profile Scorecard */}
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 glass-panel-gold px-5 py-2 rounded-full border border-champagne-500/30">
            <div className="flex items-center text-amber-400 space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <span className="font-mono text-xs font-bold text-champagne-100">
              {rating} / 5.0 Rating
            </span>
            <span className="text-[11px] font-mono text-champagne-400/80">
              • {reviewCount} {Number(reviewCount) === 1 ? 'Review' : 'Reviews'} on Google
            </span>
          </div>
        </div>

        {/* Moving Reviews Carousel */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Google client reviews"
          onMouseEnter={() => setIsPointerPaused(true)}
          onMouseLeave={() => setIsPointerPaused(false)}
          onFocusCapture={() => setIsPointerPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setIsPointerPaused(false);
            }
          }}
        >
          <p className="sr-only" role="status" aria-live="polite">
            {statusMessage}
          </p>

          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="reviews-carousel-track relative gap-6 pb-2"
          >
            {displayedReviews.map((rev, idx) => (
              <div
                key={rev.id || idx}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${displayedReviews.length}`}
                className={`snap-start shrink-0 glass-panel rounded-3xl p-6 sm:p-8 border border-champagne-500/20 flex flex-col justify-between hover:border-champagne-500/40 transition-colors duration-300 relative group ${
                  displayedReviews.length === 1
                    ? 'flex-[0_0_100%] max-w-xl mx-auto'
                    : displayedReviews.length === 2
                    ? 'flex-[0_0_100%] sm:flex-[0_0_calc((100%-1.5rem)/2)]'
                    : 'flex-[0_0_100%] sm:flex-[0_0_calc((100%-1.5rem)/2)] lg:flex-[0_0_calc((100%-3rem)/3)]'
                }`}
              >
                <Quote className="absolute top-6 right-6 w-8 h-8 text-champagne-500/15 group-hover:text-champagne-500/30 transition-colors pointer-events-none" />

                <div className="space-y-4">
                  {/* Stars & Service Tag */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center text-amber-400 space-x-0.5">
                      {[...Array(Math.max(1, Math.min(5, Math.round(rev.rating || 5))))].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400">
                      {rev.service}
                    </span>
                  </div>

                  {/* Quote */}
                  <p className="text-xs sm:text-sm text-champagne-200/90 font-light leading-relaxed italic">
                    "{rev.quote}"
                  </p>
                </div>

                {/* Author & Source */}
                <div className="mt-6 pt-4 border-t border-champagne-500/15 flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-3 min-w-0">
                    {rev.authorPhoto && (
                      <img
                        src={rev.authorPhoto}
                        alt={rev.author}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-8 h-8 rounded-full object-cover border border-champagne-500/30 flex-shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <h4 className="font-serif text-sm text-champagne-100 font-medium truncate">
                        {rev.author}
                      </h4>
                      <p className="text-[10px] font-mono text-champagne-400/70">
                        {rev.date}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-champagne-500/10 text-champagne-300 border border-champagne-500/20 flex-shrink-0">
                    {rev.source}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Carousel Controls */}
          {maxStepIndex > 0 && (
            <div className="mt-8 flex items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous review"
                className="glass-panel w-10 h-10 rounded-full border border-champagne-500/25 flex items-center justify-center text-champagne-300 hover:text-champagne-100 hover:border-champagne-500/50 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center">
                {Array.from({ length: stepCount }).map((_, idx) => {
                  const isActive = idx === clampedActiveIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => scrollToStep(idx, { announce: true })}
                      aria-label={`View reviews starting at ${idx + 1}`}
                      aria-current={isActive ? 'true' : undefined}
                      className="p-2 flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-7 bg-champagne-400'
                            : 'w-2 bg-champagne-500/30 hover:bg-champagne-400/60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next review"
                className="glass-panel w-10 h-10 rounded-full border border-champagne-500/25 flex items-center justify-center text-champagne-300 hover:text-champagne-100 hover:border-champagne-500/50 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                aria-label={isAutoPlaying ? 'Pause auto-scroll' : 'Resume auto-scroll'}
                className="glass-panel w-9 h-9 rounded-full border border-champagne-500/20 flex items-center justify-center text-champagne-400 hover:text-champagne-100 hover:border-champagne-500/45 transition-colors cursor-pointer"
                title={isAutoPlaying ? 'Pause auto-scroll' : 'Resume auto-scroll'}
              >
                {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>

        {/* Link to Google Business Profile */}
        <div className="mt-12 text-center">
          <a
            href={googlePlaceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-champagne-400 hover:text-champagne-200 transition-colors py-2 border-b border-champagne-500/30"
          >
            <span>Read or Leave a Review on Google Maps</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </section>
  );
}
