import React, { useEffect, useState } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Star, ShieldCheck, Quote, ArrowUpRight } from 'lucide-react';

export default function TestimonialsSection() {
  const { testimonials } = STUDIO_CONFIG;

  const [liveData, setLiveData] = useState(null);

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

  const rating = liveData?.rating || testimonials.googleRating;
  const reviewCount = liveData?.reviewCount || testimonials.googleReviewCount;
  const googlePlaceUrl = liveData?.googlePlaceUrl || testimonials.googlePlaceUrl;
  const displayedReviews = liveData?.reviews || testimonials.reviews;

  return (
    <section 
      id="testimonials" 
      className="relative w-full py-24 sm:py-32 bg-espresso-900 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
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

        {/* Reviews Grid */}
        <div className={`grid grid-cols-1 gap-8 ${displayedReviews.length === 1 ? 'max-w-xl mx-auto' : displayedReviews.length === 2 ? 'md:grid-cols-2 max-w-4xl mx-auto' : 'md:grid-cols-3'}`}>
          {displayedReviews.map((rev) => (
            <div 
              key={rev.id}
              className="glass-panel rounded-3xl p-6 sm:p-8 border border-champagne-500/20 flex flex-col justify-between hover:border-champagne-500/40 transition-all duration-300 relative group"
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

        {/* Link to Google Business Profile */}
        <div className="mt-14 text-center">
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
