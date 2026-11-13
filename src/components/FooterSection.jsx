import React from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Sparkles, MapPin, Phone, MessageCircle, Heart } from 'lucide-react';
import InstagramIcon from './icons/InstagramIcon';

export default function FooterSection({ onBookClick }) {
  const { business } = STUDIO_CONFIG;

  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-espresso-950 text-champagne-100 border-t border-champagne-500/20 pt-16 sm:pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Top Editorial Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-16 border-b border-champagne-500/15">
          
          {/* Brand Column (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex flex-col">
              <span className="font-serif text-2xl sm:text-3xl font-light tracking-[0.2em] uppercase text-warmIvory">
                BROWN
              </span>
              <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-champagne-500 -mt-1">
                BY BHŪMIKA • UNISEX SALON PUNE
              </span>
            </div>

            <p className="text-xs sm:text-sm text-champagne-300/80 font-light leading-relaxed max-w-sm">
              Look Good • Feel Good • Be You. A luxury unisex beauty sanctuary located at Goodluck Chowk, FC Road, Deccan Gymkhana, Pune. Specializing in Creative Director haircuts, French Balayage, Hydra Facials, and bespoke bridal artistry.
            </p>

            <div className="pt-2 flex items-center space-x-3">
              <a
                href={business.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full glass-panel text-champagne-300 hover:text-champagne-100 hover:border-champagne-500/50 transition-all"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${business.contact.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full glass-panel text-champagne-300 hover:text-champagne-100 hover:border-champagne-500/50 transition-all"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={`tel:${business.contact.phone}`}
                className="p-2.5 rounded-full glass-panel text-champagne-300 hover:text-champagne-100 hover:border-champagne-500/50 transition-all"
                aria-label="Call Studio"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation (2 Cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.25em] text-champagne-400 font-semibold">
              EXPERIENCES
            </h4>
            <ul className="space-y-2 text-xs font-mono text-champagne-300/80">
              <li><a href="#transformation" className="hover:text-champagne-100 transition-colors">Hair Metamorphosis</a></li>
              <li><a href="#services" className="hover:text-champagne-100 transition-colors">Caramel Balayage</a></li>
              <li><a href="#experiences" className="hover:text-champagne-100 transition-colors">Haute Bridal Edit</a></li>
              <li><a href="#pricing" className="hover:text-champagne-100 transition-colors">Pricing Menu</a></li>
              <li><a href="#portfolio" className="hover:text-champagne-100 transition-colors">Client Gallery</a></li>
            </ul>
          </div>

          {/* Studio Hours & Days (2 Cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.25em] text-champagne-400 font-semibold">
              ATELIER HOURS
            </h4>
            <div className="text-xs font-mono text-champagne-300/80 space-y-1.5 leading-relaxed">
              <p className="text-champagne-200">Tue – Sun:</p>
              <p>10:00 AM – 8:00 PM</p>
              <p className="text-champagne-200 pt-2">Monday:</p>
              <p>By VIP Appointment</p>
              <p className="text-emerald-400 text-[10px] pt-1">
                Verified Closing Time: 8 PM
              </p>
            </div>
          </div>

          {/* Studio Location Address (3 Cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.25em] text-champagne-400 font-semibold">
              PUNE STUDIO
            </h4>
            <div className="text-xs text-champagne-300/80 font-light space-y-1 leading-relaxed">
              <p className="font-medium text-champagne-100">Brown by Bhumika</p>
              <p>{business.address.street}</p>
              <p>{business.address.locality}</p>
              <p>{business.address.city}, {business.address.state} {business.address.pincode}</p>
              
              <div className="pt-3">
                <button
                  onClick={() => onBookClick()}
                  className="px-4 py-2 rounded-full text-[11px] font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all"
                >
                  Reserve Appointment
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Legal & SEO Keywords Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-champagne-400/60 gap-4">
          <p>
            © {currentYear} Brown by Bhumika. All rights reserved. Goodluck Chowk, FC Road, Pune.
          </p>
          <div className="flex items-center space-x-4 text-[10px] tracking-wider uppercase">
            <span>Deccan Gymkhana</span>
            <span>•</span>
            <span>Haute Bridal Makeup</span>
            <span>•</span>
            <span>Couture Hair Architecture</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
