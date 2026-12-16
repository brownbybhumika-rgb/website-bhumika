import React, { useState, useEffect } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import {
  X,
  ArrowUpRight,
  MapPin
} from 'lucide-react';
import InstagramIcon from './icons/InstagramIcon';

function getInstagramEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i);
  if (!match) return null;
  return `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/embed/`;
}

function getItemsPerView() {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

export default function InstagramPortfolio() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxItem, setLightboxItem] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const [itemsPerView, setItemsPerView] = useState(getItemsPerView);

  const portfolioItems = STUDIO_CONFIG.portfolio;
  const distinctCategories = Array.from(
    new Set(portfolioItems.map(item => item.category).filter(Boolean))
  );
  const showCategoryTabs = distinctCategories.length > 1;
  const categories = ["All", ...distinctCategories];

  const filteredItems = activeCategory === "All"
    ? portfolioItems
    : portfolioItems.filter(item => item.category.toLowerCase() === activeCategory.toLowerCase());

  const canSlide = filteredItems.length > itemsPerView;
  const slides = canSlide
    ? [...filteredItems, ...filteredItems.slice(0, itemsPerView)]
    : filteredItems;

  useEffect(() => {
    const onResize = () => {
      setItemsPerView(getItemsPerView());
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setIsResetting(true);
    setCurrentIndex(0);
    const id = requestAnimationFrame(() => setIsResetting(false));
    return () => cancelAnimationFrame(id);
  }, [activeCategory, itemsPerView]);

  useEffect(() => {
    if (!canSlide || lightboxItem) return;
    const timer = setInterval(() => {
      setIsResetting(false);
      setCurrentIndex(prev => (prev >= filteredItems.length ? prev : prev + 1));
    }, 2800);
    return () => clearInterval(timer);
  }, [canSlide, lightboxItem, filteredItems.length]);

  useEffect(() => {
    if (!canSlide || currentIndex < filteredItems.length) return;
    const resetTimer = setTimeout(() => {
      setIsResetting(true);
      setCurrentIndex(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsResetting(false);
        });
      });
    }, 750);
    return () => clearTimeout(resetTimer);
  }, [canSlide, currentIndex, filteredItems.length]);

  const { business } = STUDIO_CONFIG;

  return (
    <section 
      id="portfolio" 
      className="relative w-full py-24 sm:py-32 bg-espresso-950 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-6">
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

          {/* Category Tabs (shown when multiple categories exist) */}
          {showCategoryTabs && (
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
          )}
        </div>

        {/* Official Instagram Profile Header Card */}
        <div className="mb-10 glass-panel-gold rounded-2xl border border-champagne-500/25 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-amber-500 via-champagne-400 to-rose-400 shrink-0">
              <div className="w-full h-full rounded-full bg-espresso-950 flex items-center justify-center font-serif text-xl text-champagne-200 border border-espresso-900">
                B
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={business.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-xl sm:text-2xl text-warmIvory hover:text-champagne-300 transition-colors"
                >
                  {business.contact.instagramHandle}
                </a>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-champagne-500/15 text-champagne-300 border border-champagne-500/30">
                  Official Studio Feed
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-champagne-300/80 font-light">
                <span className="inline-flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-champagne-500" />
                  <span>FC Road, Pune</span>
                </span>
                <span>
                  Artist:{' '}
                  <a
                    href={business.contact.instagramArtistUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-champagne-200 hover:underline font-mono"
                  >
                    {business.contact.instagramArtistHandle}
                  </a>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={business.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-champagne-500 to-amber-600 text-espresso-950 text-xs font-mono font-bold uppercase tracking-wider hover:brightness-110 transition-all shadow-lg shadow-champagne-500/20"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Follow Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Auto-Changing Carousel */}
        <div className="relative">
          <div className="overflow-hidden">
            <div
              className={`flex w-full ${isResetting ? '' : 'transition-transform duration-700 ease-in-out'}`}
              style={{
                transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`
              }}
            >
              {slides.map((item, idx) => {
                const embedUrl = getInstagramEmbedUrl(item.instagramUrl);
                const slideKey = `${item.id}-${idx}`;
                const isVisibleSlide = idx >= currentIndex && idx < currentIndex + itemsPerView;

                if (!item.image && !item.video && embedUrl) {
                  return (
                    <div
                      key={slideKey}
                      className="px-2.5 shrink-0"
                      style={{ width: `${100 / itemsPerView}%` }}
                    >
                      <div className="rounded-2xl overflow-hidden glass-panel border border-champagne-500/25 aspect-[4/5] bg-espresso-950">
                        <div className="w-full h-full overflow-hidden">
                          <iframe
                            src={embedUrl}
                            title={item.title || 'Instagram Post'}
                            scrolling="no"
                            className="w-full border-0 bg-espresso-950"
                            style={{
                              height: 'calc(100% + 56px)',
                              marginTop: '-56px'
                            }}
                            loading="lazy"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowTransparency="true"
                          />
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={slideKey}
                    className="px-2.5 shrink-0"
                    style={{ width: `${100 / itemsPerView}%` }}
                  >
                    <div
                      className="group relative rounded-2xl overflow-hidden glass-panel border border-champagne-500/20 aspect-[4/5] cursor-pointer bg-espresso-900"
                      onClick={() => setLightboxItem(item)}
                    >
                      {item.video && isVisibleSlide ? (
                        <video
                          src={item.video}
                          poster={item.image}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="auto"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : item.video ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-95"
                          loading="lazy"
                        />
                      ) : (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-95"
                          loading="lazy"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subtle Slide Progress Indicator (no buttons) */}
          {canSlide && (
            <div className="mt-6 flex items-center justify-center space-x-2">
              {filteredItems.map((item, idx) => {
                const activeIdx = currentIndex % filteredItems.length;
                return (
                  <span
                    key={item.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeIdx === idx
                        ? 'w-7 bg-champagne-400'
                        : 'w-1.5 bg-champagne-500/30'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Instagram Profile Link Banner */}
        <div className="mt-14 text-center">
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
      {lightboxItem && (
        <div 
          className="fixed inset-0 z-50 bg-espresso-950/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div 
            className="relative max-w-4xl w-full max-h-[90vh] glass-panel-gold rounded-3xl overflow-hidden border border-champagne-500/30 shadow-2xl flex flex-col md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute top-4 right-4 z-30 p-2.5 rounded-full glass-panel text-champagne-200 hover:text-champagne-100 border border-champagne-500/30"
              aria-label="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Video, Image, or Instagram Post Embed */}
            <div className="md:w-3/5 bg-espresso-950 flex items-center justify-center p-2 min-h-[360px]">
              {lightboxItem.video ? (
                <video
                  src={lightboxItem.video}
                  poster={lightboxItem.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  className="max-h-[75vh] w-auto rounded-2xl"
                />
              ) : getInstagramEmbedUrl(lightboxItem.instagramUrl) ? (
                <iframe
                  src={getInstagramEmbedUrl(lightboxItem.instagramUrl)}
                  title={lightboxItem.title}
                  className="w-full h-[520px] max-h-[75vh] rounded-2xl border-0 bg-white"
                  allowTransparency="true"
                />
              ) : (
                <img 
                  src={lightboxItem.image} 
                  alt={lightboxItem.title} 
                  className="max-h-[75vh] w-auto object-contain rounded-2xl"
                />
              )}
            </div>

            {/* Info Drawer */}
            <div className="md:w-2/5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="glass-panel px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-champagne-300 border border-champagne-500/20 inline-block">
                  {lightboxItem.category}
                </span>

                <h3 className="font-serif text-2xl text-champagne-100">
                  {lightboxItem.title}
                </h3>

                <p className="text-sm text-champagne-200/80 font-light leading-relaxed">
                  {lightboxItem.caption}
                </p>
              </div>

              <div className="pt-6 border-t border-champagne-500/20 flex flex-col gap-3">
                <a
                  href={lightboxItem.instagramUrl || business.contact.instagramUrl}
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
