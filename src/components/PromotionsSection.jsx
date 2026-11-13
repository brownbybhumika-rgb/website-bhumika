import React from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, Calendar, Tag, ArrowRight } from 'lucide-react';

export default function PromotionsSection({ onClaimOffer }) {
  const offers = STUDIO_CONFIG.offers;

  return (
    <section 
      id="offers" 
      className="relative w-full py-24 sm:py-32 bg-espresso-900 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em] mb-3">
            <Tag className="w-3.5 h-3.5 text-champagne-500" />
            <span>SEASONAL CURATIONS</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-tight text-champagne-50">
            Current <span className="italic font-normal gold-text-gradient">Privileges</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-champagne-200/80 font-light">
            Exclusive campaign packages thoughtfully curated for brides-to-be, festival celebrations, and complete style revamps.
          </p>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {offers.map((offer) => (
            <div 
              key={offer.id}
              className="glass-panel-gold rounded-3xl p-6 sm:p-8 border border-champagne-500/30 flex flex-col justify-between hover:border-champagne-500/60 transition-all duration-300 shadow-xl group"
            >
              <div className="space-y-4">
                {/* Badge */}
                <div className="flex items-center justify-between">
                  <span className="glass-panel px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-300 border border-champagne-500/30">
                    {offer.badge}
                  </span>
                  <span className="text-[10px] font-mono text-champagne-400">
                    {offer.validity}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-serif text-2xl text-champagne-100 group-hover:text-champagne-300 transition-colors">
                  {offer.title}
                </h3>

                {/* Description */}
                <p className="text-xs sm:text-sm text-champagne-200/80 leading-relaxed font-light">
                  {offer.description}
                </p>

                {/* Terms Note */}
                <p className="text-[11px] text-champagne-400/80 font-mono italic">
                  * {offer.terms}
                </p>
              </div>

              {/* Price & Action */}
              <div className="mt-8 pt-6 border-t border-champagne-500/20 space-y-4">
                <div className="flex items-baseline space-x-3">
                  <span className="font-sans font-semibold text-xl sm:text-2xl text-champagne-200 tracking-tight">
                    {offer.promotionalPrice}
                  </span>
                  {offer.originalPrice && (
                    <span className="text-xs font-mono line-through text-champagne-400/70">
                      {offer.originalPrice}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => onClaimOffer(offer.title, "Special Offer")}
                  className="w-full py-3 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all flex items-center justify-center space-x-2 shadow-md shadow-champagne-500/20"
                >
                  <span>{offer.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
