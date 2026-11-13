import React, { useState } from 'react';
import { 
  Scissors, 
  Crown, 
  Sparkles, 
  GraduationCap, 
  Layers, 
  Clock, 
  UserCheck, 
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

export default function UnisexSalonPlan({ onSelectService, onAcademyClick }) {
  const [activeZone, setActiveZone] = useState('hair-architecture');

  const zones = [
    {
      id: 'hair-architecture',
      number: '01',
      title: 'Precision Hair Architecture',
      subtitle: 'Unisex Sculpting, Dry Cutting & Silhouette Balancing',
      desc: 'Every haircut begins with a structural bone-structure and growth-pattern diagnostic. We employ French dry-cutting and geometric layering tailored for both men and women.',
      specifications: [
        'Bespoke Silhouette Consultation',
        'French Scissor-Over-Comb Ergonomics',
        'Thermal Ceramic Roller Finish',
        'Organic Botanical Scalp Prep'
      ],
      leadStylist: 'Bhumika Sharma (Creative Director)',
      avgTime: '60 - 75 Mins',
      popularServices: [
        { name: 'Couture Silhouette Cut & Gloss Blowout', price: '₹3,500' },
        { name: 'Senior Stylist Creative Restyle', price: '₹2,200' },
        { name: 'Curtain Fringe & Face-Framing Layering', price: '₹1,500' }
      ]
    },
    {
      id: 'mens-lounge',
      number: '02',
      title: "Men's Executive Barbering Suite",
      subtitle: 'Architectural Fades, Straight-Razor Shaving & Scalp Detox',
      desc: 'A dedicated masculine grooming realm where traditional Italian barbershop craft meets modern dermatology. Clean lines, zero-gap clippers, and ozone steam.',
      specifications: [
        'Skin Taper, Drop & Low Shadow Fades',
        'Straight-Razor Hot Towel Shave',
        'Ozone Eucalyptus Beard Conditioning',
        'Charcoal Scalp Exfoliation Massage'
      ],
      leadStylist: 'Marco Rossi (Master Barber)',
      avgTime: '45 - 60 Mins',
      popularServices: [
        { name: 'Executive Fade & Beard Architecture', price: '₹1,800' },
        { name: 'Traditional Hot Towel Royal Shave', price: '₹1,200' },
        { name: 'Charcoal Scalp Detox & High-Frequency Treatment', price: '₹2,400' }
      ]
    },
    {
      id: 'color-lab',
      number: '03',
      title: 'The Color & Balayage Laboratory',
      subtitle: 'Dimensional Foil Painting, French Balayage & Glazing',
      desc: 'Our open-concept dispensary uses molecular bond protectors and ammonia-free pigments to preserve hair elasticity while creating radiant multi-tonal brilliance.',
      specifications: [
        'Hand-Painted French Balayage',
        'Illumina Acidic Gloss Glazes',
        'Olaplex & K18 Molecular Bond Infusion',
        'Corrective Color Neutralization'
      ],
      leadStylist: 'Elena Vance (Color Director)',
      avgTime: '180 - 240 Mins',
      popularServices: [
        { name: 'Signature Sunburst French Balayage', price: '₹9,500' },
        { name: 'Global Rich Brunette / Blonde Gloss Melt', price: '₹5,500' },
        { name: 'Babylights & Face-Framing Accent', price: '₹4,500' }
      ]
    },
    {
      id: 'japanese-spa',
      number: '04',
      title: 'Japanese Head Spa & Texture Reconstruct',
      subtitle: 'Micro-Mist Scalp Therapy, Keratin & Hair Botox',
      desc: 'Relax on fully reclining flat wash beds under ultra-fine warm micro-mist rings. Restores dry, bleached, or stressed cuticles to liquid silk glass hair.',
      specifications: [
        '10-Step Scalp Dermabrasion & Ultrasound',
        'Micro-Mist Waterfall Scalp Rinse',
        'Formaldehyde-Free Organic Keratin Botox',
        'Cranial Acupressure Release'
      ],
      leadStylist: 'Senior Spa Trichologist',
      avgTime: '75 - 180 Mins',
      popularServices: [
        { name: 'Organic Gold Keratin Botox Reconstruct', price: '₹8,500' },
        { name: 'Tokyo Micro-Mist Japanese Scalp Spa', price: '₹3,800' },
        { name: 'Olaplex Intensive Molecular Repair Ritual', price: '₹2,800' }
      ]
    },
    {
      id: 'bridal-atelier',
      number: '05',
      title: 'Private Bridal & Haute Suite',
      subtitle: '16-Hour Waterproof HD Airbrush & Draping Sanctuary',
      desc: 'A private VIP suite for the bride, groom, and bridal entourage. Featuring 4K vanity lighting, bespoke jewelry anchoring, and waterproof Airflash artistry.',
      specifications: [
        '16-Hour Waterproof HD Airbrush Makeup',
        'Regional Saree, Dupatta & Lehenga Draping',
        'Fresh Floral & Heritage Kundan Hair Styling',
        'Groom Coordination & Touch-Up'
      ],
      leadStylist: 'Bhumika Sharma (Master Couturier)',
      avgTime: '3.5 - 4.5 Hours',
      popularServices: [
        { name: 'The Imperial Royal Bride Suite', price: '₹45,000' },
        { name: 'Contemporary Minimalist Reception Glam', price: '₹28,000' },
        { name: 'Destination Wedding Entourage (Full Day)', price: 'Custom' }
      ]
    },
    {
      id: 'academy-wing',
      number: '06',
      title: 'Bhūmika International Academy',
      subtitle: 'CIDESCO & Govt-Accredited Professional Programs',
      desc: 'Our dedicated educational wing where aspiring hairdressers and makeup artists train on live models with professional vanity kits included.',
      specifications: [
        'Small Batches of Max 10 Students',
        'Vanity Kit Worth ₹45,000 Included',
        '40+ Live Model Practice Sessions',
        'CIDESCO & Skill India Diplomas'
      ],
      leadStylist: 'Academy Faculty & Guest Artists',
      avgTime: '6 Weeks to 6 Months',
      popularServices: [
        { name: 'Master Diploma in Professional Cosmetology (6 Mos)', price: '₹1,85,000' },
        { name: 'Advanced Bridal & Airbrush Makeup Artistry (8 Wks)', price: '₹85,000' },
        { name: 'Precision Haircutting & Color Chemistry (6 Wks)', price: '₹65,000' }
      ]
    }
  ];

  const currentZone = zones.find(z => z.id === activeZone) || zones[0];

  return (
    <section id="salon-plan" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto border-t border-white/10">
      
      {/* Section Header */}
      <div className="max-w-3xl mb-16">
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/50 block mb-3">
          The Architectural Blueprint
        </span>
        <h2 className="text-3xl sm:text-5xl font-display font-light text-white tracking-tight">
          A Purpose-Built <br />
          <span className="italic font-serif text-white/80">Unisex Salon Plan</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-white/60 leading-relaxed max-w-2xl font-sans">
          Engineered around ergonomics, private consultation, and gender-inclusive craft. Select any operational zone below to explore the technical specifications and service menu.
        </p>
      </div>

      {/* Zone Selector Nav Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-12">
        {zones.map((zone) => (
          <button
            key={zone.id}
            onClick={() => setActiveZone(zone.id)}
            className={`p-4 rounded-xl text-left border transition-all duration-200 flex flex-col justify-between h-28 ${
              activeZone === zone.id
                ? 'bg-white text-black border-white shadow-lg'
                : 'bg-white/[0.02] hover:bg-white/[0.05] border-white/10 text-white/70 hover:text-white'
            }`}
          >
            <span className={`font-mono text-xs font-bold ${activeZone === zone.id ? 'text-black' : 'text-white/40'}`}>
              {zone.number}
            </span>
            <span className="text-xs font-medium tracking-tight line-clamp-2">
              {zone.title}
            </span>
          </button>
        ))}
      </div>

      {/* Active Zone Detail Card */}
      <div className="rounded-2xl border border-white/15 bg-white/[0.02] p-8 sm:p-12 relative overflow-hidden backdrop-blur-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Description & Specifications */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-white/10 text-white font-semibold">
                ZONE {currentZone.number}
              </span>
              <span className="font-mono text-xs text-white/50 uppercase tracking-widest">
                {currentZone.avgTime}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-display font-light text-white">
              {currentZone.title}
            </h3>

            <p className="text-sm font-serif italic text-white/70">
              {currentZone.subtitle}
            </p>

            <p className="text-sm text-white/70 leading-relaxed font-sans">
              {currentZone.desc}
            </p>

            {/* Technical Specifications */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/40 block">
                Technical Highlights & Equipment:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentZone.specifications.map((spec, i) => (
                  <div key={i} className="flex items-center space-x-2 text-xs text-white/80">
                    <Check className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 text-xs font-mono text-white/50">
              Lead Practitioner: <span className="text-white font-medium">{currentZone.leadStylist}</span>
            </div>
          </div>

          {/* Right Column: Menu & Direct Booking */}
          <div className="lg:col-span-5 bg-black/40 rounded-xl p-6 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-white/60">
                Signature Menu
              </span>
              <span className="font-mono text-[11px] text-white/40">
                Price Range
              </span>
            </div>

            <div className="space-y-3">
              {currentZone.popularServices.map((svc, idx) => (
                <div 
                  key={idx}
                  className="p-3.5 rounded-lg border border-white/10 hover:border-white/30 bg-white/[0.02] flex items-center justify-between transition group cursor-pointer"
                  onClick={() => onSelectService(svc.name, svc.price)}
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-white group-hover:text-white/80 transition">
                      {svc.name}
                    </p>
                    <p className="text-[10px] font-mono text-white/40">
                      Click to reserve chair
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-white">
                      {svc.price}
                    </span>
                    <ArrowRight className="w-3 h-3 text-white/40 group-hover:text-white group-hover:translate-x-0.5 transition" />
                  </div>
                </div>
              ))}
            </div>

            {currentZone.id === 'academy-wing' ? (
              <button
                onClick={onAcademyClick}
                className="w-full mt-2 py-3 rounded-lg bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition text-center"
              >
                Download Syllabus & Apply
              </button>
            ) : (
              <button
                onClick={() => onSelectService(currentZone.popularServices[0].name, currentZone.popularServices[0].price)}
                className="w-full mt-2 py-3 rounded-lg bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition text-center"
              >
                Book This Zone
              </button>
            )}
          </div>

        </div>
      </div>

    </section>
  );
}
