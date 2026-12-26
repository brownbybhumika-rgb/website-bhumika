import React from 'react';
import { MapPin, Phone, Clock, MessageCircle, ArrowUp } from 'lucide-react';
import { SALON_DATA } from '../data/salonData';

export default function AtelierLocation({ onBookClick }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="location" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto border-t border-white/10">
      
      {/* Studio Location Card */}
      <div className="rounded-2xl border border-white/15 bg-white/[0.02] p-8 sm:p-12 mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/50 block">
              Flagship Atelier & Academy
            </span>
            <h3 className="text-3xl sm:text-4xl font-display font-light text-white">
              The Bhūmika Sanctuary
            </h3>
            <p className="text-sm text-white/60 leading-relaxed font-sans max-w-xl">
              Equipped with private VIP bridal suites, ergonomic flat-bed Japanese scalp basins, an open color chemistry bar, and an educational academy theater.
            </p>

            <div className="space-y-3 pt-2 text-xs font-mono text-white/80">
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-white/40 flex-shrink-0 mt-0.5" />
                <span>{SALON_DATA.brand.address}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Clock className="w-4 h-4 text-white/40 flex-shrink-0" />
                <span>{SALON_DATA.brand.hours}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-white/40 flex-shrink-0" />
                <span>Hotline: {SALON_DATA.brand.phone}</span>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${SALON_DATA.brand.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Bhumika%20Atelier!%20I%20would%20like%20to%20reserve%20an%20appointment.`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition flex items-center space-x-2"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Concierge</span>
              </a>

              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(SALON_DATA.brand.address)}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-full border border-white/20 hover:border-white text-white/80 hover:text-white text-xs font-mono transition"
              >
                Google Maps Directions
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-white/10 aspect-[4/3] bg-black">
            <img
              src="/images/salon-interior.jpg"
              alt="Bhūmika Luxury Salon Interior"
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>

        </div>
      </div>

      {/* Footer Bottom */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-white/40 gap-4">
        <p>© {new Date().getFullYear()} BHŪMIKA Haute Salon, Bridal Atelier & Academy. All Rights Reserved.</p>
        
        <button
          onClick={scrollToTop}
          className="flex items-center space-x-1.5 hover:text-white transition"
        >
          <span>Back to Top</span>
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>

    </footer>
  );
}
