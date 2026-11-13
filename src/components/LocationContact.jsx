import React from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { MapPin, Clock, Phone, MessageCircle, Compass, Navigation, ArrowUpRight } from 'lucide-react';
import InstagramIcon from './icons/InstagramIcon';

export default function LocationContact({ onBookClick }) {
  const { business } = STUDIO_CONFIG;

  return (
    <section 
      id="contact" 
      className="relative w-full py-24 sm:py-32 bg-espresso-950 text-champagne-100 overflow-hidden border-t border-champagne-500/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center space-x-2 text-champagne-400 font-mono text-xs uppercase tracking-[0.3em] mb-3">
            <Compass className="w-3.5 h-3.5 text-champagne-500" />
            <span>PUNE ATELIER</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-tight text-champagne-50">
            The Studio <span className="italic font-normal gold-text-gradient">Sanctuary</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-champagne-200/80 font-light">
            Conveniently situated at Goodluck Chowk on Ferguson College Road, Deccan Gymkhana, Pune.
          </p>
        </div>

        {/* 2-Column Split: Detailed Info & 3D-Styled Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Studio Details Card (5 Cols) */}
          <div className="lg:col-span-5 glass-panel-gold rounded-3xl p-6 sm:p-10 border border-champagne-500/30 flex flex-col justify-between space-y-8 shadow-2xl">
            
            <div className="space-y-6">
              <div>
                <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-champagne-400 block mb-1">
                  OFFICIAL ATELIER ADDRESS
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-warmIvory font-light">
                  Brown by Bhumika
                </h3>
              </div>

              {/* Address */}
              <div className="flex items-start space-x-3.5 pt-2">
                <MapPin className="w-5 h-5 text-champagne-500 shrink-0 mt-0.5" />
                <div className="text-sm text-champagne-200/90 font-light leading-relaxed">
                  <p className="font-medium text-champagne-100">{business.address.street}</p>
                  <p>{business.address.locality}</p>
                  <p>{business.address.city}, {business.address.state} {business.address.pincode}</p>
                </div>
              </div>

              {/* Verified Hours */}
              <div className="flex items-start space-x-3.5 pt-2">
                <Clock className="w-5 h-5 text-champagne-500 shrink-0 mt-0.5" />
                <div className="text-sm text-champagne-200/90 font-light leading-relaxed">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-champagne-100">Verified Opening Hours:</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Open Today until 8:00 PM
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-champagne-300/80 font-mono">
                    {business.googleBusiness.openingHoursText}
                  </p>
                </div>
              </div>

              {/* Direct Telephone */}
              <div className="flex items-start space-x-3.5 pt-2">
                <Phone className="w-5 h-5 text-champagne-500 shrink-0 mt-0.5" />
                <div className="text-sm font-light">
                  <p className="font-medium text-champagne-100">Concierge Desk:</p>
                  <a 
                    href={`tel:${business.contact.phone}`}
                    className="font-mono text-champagne-300 hover:text-champagne-100 transition-colors"
                  >
                    {business.contact.phoneFormatted}
                  </a>
                </div>
              </div>

              {/* Social Channels */}
              <div className="flex items-start space-x-3.5 pt-2">
                <InstagramIcon className="w-5 h-5 text-champagne-500 shrink-0 mt-0.5" />
                <div className="text-sm font-light space-y-1">
                  <p className="font-medium text-champagne-100">Instagram Profiles:</p>
                  <div className="flex flex-col gap-1 text-xs font-mono">
                    <a 
                      href={business.contact.instagramUrl}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-champagne-400 hover:text-champagne-200"
                    >
                      Studio: {business.contact.instagramHandle}
                    </a>
                    <a 
                      href={business.contact.instagramArtistUrl}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-champagne-400 hover:text-champagne-200"
                    >
                      Artist: {business.contact.instagramArtistHandle}
                    </a>
                  </div>
                </div>
              </div>

            </div>

            {/* Quick CTAs */}
            <div className="pt-6 border-t border-champagne-500/20 flex flex-col sm:flex-row gap-3">
              <a
                href={business.googleBusiness.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-full text-xs font-mono uppercase tracking-wider bg-espresso-800 text-champagne-200 border border-champagne-500/30 hover:bg-espresso-700 transition-all flex items-center justify-center space-x-2"
              >
                <Navigation className="w-3.5 h-3.5 text-champagne-400" />
                <span>Get Directions</span>
              </a>

              <a
                href={`https://wa.me/${business.contact.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Brown%20by%20Bhumika,%20I%20am%20interested%20in%20visiting%20the%20studio.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-full text-xs font-mono uppercase tracking-wider bg-champagne-500 text-espresso-950 font-bold hover:bg-champagne-400 transition-all flex items-center justify-center space-x-2 shadow-md shadow-champagne-500/20"
              >
                <MessageCircle className="w-3.5 h-3.5 text-espresso-950" />
                <span>WhatsApp</span>
              </a>
            </div>

          </div>

          {/* Interactive 3D Styled Map Card (7 Cols) */}
          <div className="lg:col-span-7 glass-panel rounded-3xl overflow-hidden border border-champagne-500/20 flex flex-col shadow-2xl relative min-h-[420px]">
            
            {/* Top Bar with Status */}
            <div className="p-4 sm:px-6 bg-espresso-900/90 border-b border-champagne-500/20 flex items-center justify-between z-10">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-mono tracking-widest uppercase text-champagne-200">
                  DECCAN GYMKHANA ATELIER LOCATION
                </span>
              </div>
              <a
                href={business.googleBusiness.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-champagne-400 hover:text-champagne-200 flex items-center space-x-1"
              >
                <span>Full Map</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Embedded Google Map iframe with dark contrast styling */}
            <div className="relative flex-1 w-full h-full min-h-[380px]">
              <iframe
                title="Brown by Bhumika Studio Location Pune"
                src={`https://maps.google.com/maps?q=Goodluck+Chowk,+Ferguson+College+Road,+Deccan+Gymkhana,+Pune+411004&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(85%) contrast(120%)' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 w-full h-full"
              />

              {/* Floating Pune Landmark Callout Card */}
              <div className="absolute bottom-6 left-6 right-6 sm:right-auto sm:max-w-xs glass-panel-gold p-4 rounded-2xl border border-champagne-500/40 shadow-2xl pointer-events-none">
                <div className="flex items-center space-x-2 text-champagne-400 mb-1">
                  <MapPin className="w-4 h-4 text-champagne-500" />
                  <span className="text-[11px] font-mono tracking-widest uppercase font-bold">
                    LANDMARK
                  </span>
                </div>
                <p className="font-serif text-sm text-warmIvory">
                  Goodluck Chowk & FC Road
                </p>
                <p className="text-[11px] text-champagne-200/80 font-light mt-0.5">
                  Pulachi Wadi, Deccan Gymkhana, Pune
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
