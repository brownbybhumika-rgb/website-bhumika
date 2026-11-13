import React, { useState } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, Maximize2, X, ArrowUpRight } from 'lucide-react';
import InstagramIcon from './icons/InstagramIcon';

export default function InstagramPortfolio() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxImage, setLightboxImage] = useState(null);

  const portfolioItems = STUDIO_CONFIG.portfolio;
  const categories = ["All", "Bridal", "Hair", "Transformations", "Makeup"];

  const filteredItems = activeCategory === "All"
    ? portfolioItems
    : portfolioItems.filter(item => item.category.toLowerCase() === activeCategory.toLowerCase());

  const { business } = STUDIO_CONFIG;

  return (
    <section 
      id="portfolio" 
      className="relative w-full py-24 sm:py-32 bg-espresso-950 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em] mb-3">
              <InstagramIcon className="w-3.5 h-3.5 text-champagne-500" />
              <span>THE VISUAL ARCHIVE</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-tight text-champagne-50">
              Real Beauty. <br />
              <span className="italic font-normal gold-text-gradient">Real Transformations.</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-champagne-200/80 font-light">
              Unfiltered, authentic transformations captured inside our Pune atelier. Real clients, regal results.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 glass-panel p-1.5 rounded-full border border-champagne-500/20 self-start md:self-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-mono tracking-widest uppercase transition-all ${
                  activeCategory === cat
                    ? 'bg-champagne-500 text-espresso-950 font-bold shadow-md'
                    : 'text-champagne-300 hover:text-champagne-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Editorial Masonry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div 
              key={item.id}
              className="group relative rounded-2xl overflow-hidden glass-panel border border-champagne-500/20 hover:border-champagne-500/50 transition-all duration-500 aspect-square cursor-pointer"
              onClick={() => setLightboxImage(item)}
            >
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-95"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/95 via-espresso-950/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-6 flex flex-col justify-end" />
              
              {/* Category Tag */}
              <div className="absolute top-4 left-4 z-10">
                <span className="glass-panel px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-300 border border-champagne-500/20">
                  {item.category}
                </span>
              </div>

              {/* View Overlay Button */}
              <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="p-2 rounded-full glass-panel-gold text-champagne-100 inline-flex items-center justify-center">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Hover Caption */}
              <div className="absolute bottom-4 left-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <h4 className="font-serif text-lg text-warmIvory mb-1">
                  {item.title}
                </h4>
                <p className="text-xs text-champagne-300/80 font-light line-clamp-2 mb-2">
                  {item.caption}
                </p>
                <div className="flex items-center space-x-1 text-[10px] font-mono tracking-wider text-champagne-400">
                  <InstagramIcon className="w-3 h-3 text-champagne-500" />
                  <span>{business.contact.instagramHandle}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Instagram Profile Link Banner */}
        <div className="mt-16 text-center">
          <a
            href={business.contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-3 px-8 py-3.5 rounded-full glass-panel-gold border border-champagne-500/30 text-xs font-mono uppercase tracking-[0.2em] text-champagne-100 hover:border-champagne-500 hover:scale-105 transition-all shadow-xl group"
          >
            <InstagramIcon className="w-4 h-4 text-champagne-400 group-hover:text-champagne-200" />
            <span>Follow {business.contact.instagramHandle} on Instagram</span>
            <ArrowUpRight className="w-4 h-4 text-champagne-400" />
          </a>
        </div>

      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-50 bg-espresso-950/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxImage(null)}
        >
          <div 
            className="relative max-w-4xl w-full max-h-[90vh] glass-panel-gold rounded-3xl overflow-hidden border border-champagne-500/30 shadow-2xl flex flex-col md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 z-30 p-2.5 rounded-full glass-panel text-champagne-200 hover:text-champagne-100 border border-champagne-500/30"
              aria-label="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image */}
            <div className="md:w-3/5 bg-espresso-950 flex items-center justify-center p-2">
              <img 
                src={lightboxImage.image} 
                alt={lightboxImage.title} 
                className="max-h-[75vh] w-auto object-contain rounded-2xl"
              />
            </div>

            {/* Info Drawer */}
            <div className="md:w-2/5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="glass-panel px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-300 border border-champagne-500/20 inline-block">
                  {lightboxImage.category}
                </span>

                <h3 className="font-serif text-2xl text-champagne-100">
                  {lightboxImage.title}
                </h3>

                <p className="text-sm text-champagne-200/80 font-light leading-relaxed">
                  {lightboxImage.caption}
                </p>
              </div>

              <div className="pt-6 border-t border-champagne-500/20 flex flex-col gap-3">
                <a
                  href={business.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold flex items-center justify-center space-x-2"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>View On Instagram</span>
                </a>
              </div>

            </div>
          </div>
        </div>
      )}

    </section>
  );
}
