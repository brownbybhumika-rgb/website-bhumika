import React from 'react';
import { Crown, Sparkles, Check, ArrowRight, ShieldCheck } from 'lucide-react';

export default function BridalAtelier({ onBookBridal }) {
  const packages = [
    {
      title: "The Imperial Royal Bridal Suite",
      duration: "4.5 Hours",
      price: "₹45,000",
      artist: "Creative Director Bhumika",
      desc: "Designed for royal destination weddings. Full HD Airbrush waterproofing, luxury silk lashes, bespoke jewel anchoring, and 3 dupatta drape styling variations.",
      features: [
        "16-Hour Dior Airflash HD Waterproof Complexion",
        "Custom Royal Bun or Romantic Textured Waves",
        "Jewelry & Matha Patti Architectural Placement",
        "Premium 3D Silk Lashes & 24K Gold Lip Glaze",
        "Includes Groom Prep & Beard Grooming"
      ]
    },
    {
      title: "Senior Celebrity Bridal Suite",
      duration: "3.5 Hours",
      price: "₹32,000",
      artist: "Senior Celebrity Makeup Lead",
      desc: "High-definition camera-ready bridal makeover with radiant glass skin and sculpted bridal contouring tailored to Indian wedding lighting.",
      features: [
        "Ultra-HD Airbrush Base & Waterproofing",
        "Bridal Hair Sculpting with Fresh Floral Setting",
        "Saree / Lehenga Draping (12 Traditional Styles)",
        "Premium Lash Application & High-Gloss Finish"
      ]
    },
    {
      title: "Cocktail, Sangeet & Reception Glam",
      duration: "2.5 Hours",
      price: "₹18,000",
      artist: "Senior Atelier Artist",
      desc: "Red-carpet ready evening glamour: dramatic cut-crease eyes, sultry Hollywood waves, and long-wear luminous glow.",
      features: [
        "Cut-Crease, Halo or Smoked Eye Artistry",
        "Hollywood Waves, Textured Braid or Sleek High Pony",
        "Modern Cocktail Gown / Saree Draping"
      ]
    }
  ];

  return (
    <section id="bridal" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto border-t border-white/10">
      
      {/* Header */}
      <div className="max-w-3xl mb-16">
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/50 block mb-3">
          Couture Bridal Sanctuary
        </span>
        <h2 className="text-3xl sm:text-5xl font-display font-light text-white tracking-tight">
          Bespoke Bridal Make-Up <br />
          <span className="italic font-serif text-white/80">& Haute Draping</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-white/60 leading-relaxed font-sans max-w-2xl">
          Every bride receives private green room exclusivity, 4K camera-ready testing, and bespoke jewelry architectural anchoring.
        </p>
      </div>

      {/* Bridal Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {packages.map((pkg, i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/15 bg-white/[0.02] p-8 flex flex-col justify-between hover:border-white/40 transition-all duration-300 group"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
                  {pkg.artist}
                </span>
                <span className="font-mono text-xs text-white/50">
                  {pkg.duration}
                </span>
              </div>

              <h3 className="text-xl font-display font-light text-white mb-2 group-hover:text-white/90">
                {pkg.title}
              </h3>

              <p className="text-2xl font-mono font-bold text-white mb-4">
                {pkg.price}
              </p>

              <p className="text-xs text-white/60 leading-relaxed mb-6 font-sans">
                {pkg.desc}
              </p>

              <div className="space-y-2.5 pt-4 border-t border-white/10">
                {pkg.features.map((feat, fi) => (
                  <div key={fi} className="flex items-start space-x-2 text-xs text-white/80">
                    <Check className="w-3.5 h-3.5 text-white/40 flex-shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => onBookBridal(pkg.title)}
              className="w-full mt-8 py-3 rounded-xl bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition shadow-lg flex items-center justify-center space-x-2"
            >
              <span>Reserve Bridal Suite</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

    </section>
  );
}
