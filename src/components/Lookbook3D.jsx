import React, { useState } from 'react';
import { Sparkles, Eye, X, Check, Filter } from 'lucide-react';
import { SALON_DATA } from '../data/salonData';

export default function Lookbook3D({ onBookLook }) {
  const [filter, setFilter] = useState('All');
  const [activeModalItem, setActiveModalItem] = useState(null);

  const categories = ['All', 'Bridal', 'Salon', 'Transformation', 'Men', 'Academy'];

  const filteredItems = filter === 'All' 
    ? SALON_DATA.lookbook 
    : SALON_DATA.lookbook.filter(item => item.category === filter);

  return (
    <section id="lookbook" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Background flare */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-roseGold-400/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-gold-500/30 bg-gold-500/10 text-gold-300 text-xs font-mono uppercase tracking-widest mb-4">
          <Eye className="w-3.5 h-3.5" />
          <span>The Atelier Archives</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-wide">
          Curated 3D <span className="gold-text-gradient font-serif italic">Lookbook</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-champagne-200/80">
          Editorial haute coiffure, royal wedding styling, and student transformations from our international masterclasses.
        </p>

        {/* Filter Pills */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-mono transition-all ${
                filter === cat
                  ? 'bg-gold-500 text-noir-950 font-bold shadow-lg shadow-gold-500/20'
                  : 'bg-noir-900/60 text-champagne-200 border border-gold-500/20 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Interactive Perspective Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 perspective-1000">
        {filteredItems.map((item, idx) => (
          <div
            key={item.id}
            onClick={() => setActiveModalItem(item)}
            className="group relative rounded-2xl overflow-hidden glass-panel border-gold-500/20 hover:border-gold-500/60 transition-all duration-500 transform hover:-translate-y-2 hover:rotate-1 hover:shadow-2xl hover:shadow-gold-500/20 cursor-pointer"
          >
            {/* Image Container */}
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-noir-900">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 select-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-noir-950 via-noir-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

              {/* Top Tag */}
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono uppercase bg-noir-950/80 backdrop-blur-md text-gold-300 border border-gold-500/30">
                  {item.category}
                </span>
              </div>

              {/* Hover inspect pill */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="px-4 py-2 rounded-full bg-gold-500 text-noir-950 font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 shadow-xl">
                  <Sparkles className="w-3.5 h-3.5 fill-noir-950" />
                  <span>Inspect Look</span>
                </span>
              </div>

              {/* Bottom Details Overlay */}
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-xs text-gold-400 font-mono">Stylist: {item.stylist}</p>
                <h3 className="text-lg font-display font-semibold text-white group-hover:text-gold-300 transition-colors">
                  {item.title}
                </h3>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {item.tags.map((tag, tIdx) => (
                    <span 
                      key={tIdx} 
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-noir-900/90 text-slate-300 border border-slate-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lookbook Inspection Modal */}
      {activeModalItem && (
        <div 
          onClick={() => setActiveModalItem(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-noir-900 rounded-3xl border border-gold-500/40 p-6 sm:p-8 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            <button
              onClick={() => setActiveModalItem(null)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-noir-800 border border-gold-500/30 flex items-center justify-center text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-gold-500/30">
              <img
                src={activeModalItem.image}
                alt={activeModalItem.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between py-2">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-mono uppercase bg-gold-500/20 text-gold-400 border border-gold-500/30">
                  {activeModalItem.category} Look Archive
                </span>
                <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mt-3">
                  {activeModalItem.title}
                </h3>
                <p className="text-xs font-mono text-gold-400 mt-1">
                  Master Architect: {activeModalItem.stylist}
                </p>

                <p className="text-sm text-champagne-200/80 mt-4 leading-relaxed">
                  Tailored specifically to individual bone structure and skin tone. Handcrafted with high-pigment botanicals and thermal locking serums for 24-hour editorial hold.
                </p>

                <div className="mt-6 space-y-2">
                  <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                    Tags & Formulas:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeModalItem.tags.map((tag, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg bg-noir-800 border border-gold-500/20 text-xs text-champagne-200">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gold-500/20">
                <button
                  onClick={() => {
                    const look = activeModalItem.title;
                    setActiveModalItem(null);
                    onBookLook(look);
                  }}
                  className="w-full py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-noir-950 font-bold text-xs uppercase tracking-widest transition flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-4 h-4 fill-noir-950" />
                  <span>Request This Look at Atelier</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </section>
  );
}
