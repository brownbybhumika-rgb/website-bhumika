import React, { useState } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, Search, FileText, ArrowUpRight, X, Info, Check } from 'lucide-react';

export default function LuxuryPricingMenu({ onBookItem }) {
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isRateCardModalOpen, setIsRateCardModalOpen] = useState(false);

  const rateCardCategories = STUDIO_CONFIG.rateCard;

  // Search filter across all categories
  const isSearching = searchQuery.trim().length > 0;

  const searchResults = isSearching
    ? rateCardCategories.flatMap(cat => 
        cat.subcategories.flatMap(sub => 
          sub.items
            .filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
            .map(item => ({ ...item, categoryName: cat.category, subcategoryName: sub.name }))
        )
      )
    : [];

  const currentCategory = rateCardCategories[activeCategoryIndex] || rateCardCategories[0];

  return (
    <section 
      id="pricing" 
      className="relative w-full py-20 sm:py-28 bg-espresso-900 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em] mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
            <span>OFFICIAL STUDIO TARIFF</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-tight text-champagne-50">
            Salon <span className="italic font-normal gold-text-gradient">Rate Card</span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-champagne-200/80 font-light">
            Verified prices directly from our official studio menu.
          </p>

          {/* Quick Rate Card Modal Trigger */}
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              onClick={() => setIsRateCardModalOpen(true)}
              className="inline-flex items-center space-x-2 px-5 py-2 rounded-full glass-panel-gold border border-champagne-500/40 text-xs font-mono uppercase tracking-widest text-champagne-100 hover:border-champagne-400 hover:scale-105 transition-all shadow-md"
            >
              <FileText className="w-4 h-4 text-champagne-400" />
              <span>View Printed Rate Card</span>
            </button>
          </div>
        </div>

        {/* Search Bar & Category Navigation */}
        <div className="max-w-4xl mx-auto mb-8 space-y-4">
          
          {/* Instant Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services (e.g. Balayage, Hydra Facial, RICA, Pedilogix, Beard)..."
              className="w-full pl-11 pr-10 py-3 rounded-2xl glass-panel text-sm text-champagne-100 placeholder-champagne-400/50 border border-champagne-500/25 focus:outline-none focus:border-champagne-400 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-champagne-400 hover:text-champagne-100 p-1"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Tabs (shown when not searching) */}
          {!isSearching && (
            <div className="flex items-center justify-start sm:justify-center overflow-x-auto pb-2 gap-2 no-scrollbar">
              {rateCardCategories.map((cat, idx) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategoryIndex(idx)}
                  className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase whitespace-nowrap transition-all ${
                    activeCategoryIndex === idx
                      ? 'bg-champagne-500 text-espresso-950 font-bold shadow-md shadow-champagne-500/20'
                      : 'glass-panel text-champagne-300 hover:text-champagne-100'
                  }`}
                >
                  {cat.category}
                </button>
              ))}
            </div>
          )}

        </div>

        {/* Rate Card Container */}
        <div className="max-w-4xl mx-auto glass-panel-gold rounded-3xl p-6 sm:p-10 border border-champagne-500/30 shadow-2xl relative">
          
          {/* Search Results View */}
          {isSearching ? (
            <div>
              <div className="pb-4 mb-6 border-b border-champagne-500/20 flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-widest text-champagne-300">
                  Search Results for "{searchQuery}" ({searchResults.length})
                </span>
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-xs font-mono text-champagne-400 hover:text-champagne-200 underline"
                >
                  Back to Categories
                </button>
              </div>

              {searchResults.length > 0 ? (
                <div className="divide-y divide-champagne-500/10">
                  {searchResults.map((item, idx) => (
                    <div 
                      key={idx}
                      className="py-4 flex items-center justify-between hover:bg-champagne-500/5 px-3 rounded-xl transition-colors"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-serif text-base text-champagne-100">
                            {item.name}
                          </h4>
                          {item.highlight && (
                            <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-champagne-500/15 text-champagne-300 border border-champagne-500/30">
                              Popular
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-mono text-champagne-400/70">
                          {item.categoryName} • {item.subcategoryName}
                        </span>
                      </div>

                      <div className="flex items-center space-x-4">
                        <span className="font-sans font-bold text-base sm:text-lg text-champagne-200">
                          {item.price}
                        </span>
                        <button
                          onClick={() => onBookItem(item.name, item.categoryName)}
                          className="px-3 py-1 rounded-full bg-champagne-500 text-espresso-950 text-xs font-mono font-bold hover:bg-champagne-400 transition-colors"
                        >
                          Book
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-champagne-300/80 font-mono text-sm">
                  No matching services found. Please browse through the category tabs above.
                </div>
              )}
            </div>
          ) : (
            /* Category Detailed Rate Card */
            <div>
              {/* Category Header */}
              <div className="pb-6 mb-8 border-b border-champagne-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-champagne-400 block mb-1">
                    DEPARTMENT 0{activeCategoryIndex + 1}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-champagne-50 font-light">
                    {currentCategory.category}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-champagne-300/80 font-light">
                  {currentCategory.shortDesc}
                </p>
              </div>

              {/* Subcategories & Items */}
              <div className="space-y-8">
                {currentCategory.subcategories.map((sub, sIdx) => (
                  <div key={sIdx} className="space-y-3">
                    <h4 className="text-xs font-mono uppercase tracking-[0.25em] text-champagne-400 font-semibold px-2">
                      {sub.name}
                    </h4>

                    <div className="divide-y divide-champagne-500/10 glass-panel rounded-2xl overflow-hidden border border-champagne-500/15">
                      {sub.items.map((item, iIdx) => (
                        <div
                          key={iIdx}
                          className="py-3.5 px-4 sm:px-6 flex items-center justify-between hover:bg-champagne-500/5 transition-colors group"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="font-serif text-base text-champagne-100 group-hover:text-champagne-300 transition-colors">
                              {item.name}
                            </span>
                            {item.highlight && (
                              <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-champagne-500/15 text-champagne-300 border border-champagne-500/30">
                                Signature
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-4 sm:space-x-6">
                            <span className="font-sans font-bold text-sm sm:text-base text-champagne-200">
                              {item.price}
                            </span>
                            <button
                              onClick={() => onBookItem(item.name, currentCategory.category)}
                              className="px-3 py-1 rounded-full glass-panel hover:bg-champagne-500 hover:text-espresso-950 transition-all text-xs font-mono font-medium text-champagne-200 flex items-center space-x-1"
                            >
                              <span>Book</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tariff Asterisk Footnote */}
              <div className="mt-8 pt-6 border-t border-champagne-500/15 flex items-start space-x-3 text-xs text-champagne-400 font-mono">
                <Info className="w-4 h-4 text-champagne-500 shrink-0 mt-0.5" />
                <p>
                  ** Asterisk indicates starting rates; exact pricing depends on hair length, density, and prior color/chemical history. Consultation precedes all treatments.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Lightbox Modal: Physical Official Printed Rate Card */}
      {isRateCardModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-espresso-950/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIsRateCardModalOpen(false)}
        >
          <div 
            className="relative max-w-2xl w-full max-h-[92vh] glass-panel-gold rounded-3xl overflow-hidden border border-champagne-500/30 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 sm:px-6 bg-espresso-950 border-b border-champagne-500/20 flex items-center justify-between z-10">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-champagne-500" />
                <span className="text-xs font-mono uppercase tracking-widest text-champagne-200">
                  OFFICIAL STUDIO RATE CARD • BROWN BY BHUMIKA
                </span>
              </div>
              <button
                onClick={() => setIsRateCardModalOpen(false)}
                className="p-1.5 rounded-full glass-panel text-champagne-200 hover:text-champagne-100"
                aria-label="Close Rate Card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Scroller */}
            <div className="overflow-y-auto p-2 bg-espresso-900 flex justify-center">
              <img 
                src="/images/rate-card.jpg" 
                alt="Official Brown by Bhumika Rate Card" 
                className="w-full h-auto max-w-lg object-contain rounded-xl shadow-lg"
              />
            </div>

            {/* Footer */}
            <div className="p-4 bg-espresso-950 border-t border-champagne-500/20 text-center">
              <p className="text-xs text-champagne-300 font-mono">
                Goodluck Chowk, Ferguson College Road, Deccan Gymkhana, Pune
              </p>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
