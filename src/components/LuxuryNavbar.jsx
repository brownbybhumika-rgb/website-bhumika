import React, { useState, useEffect } from 'react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { Menu, X, Phone, Calendar, MessageCircle, Sparkles } from 'lucide-react';

export default function LuxuryNavbar({ onBookClick }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: "Transformation", href: "#transformation" },
    { label: "Services", href: "#services" },
    { label: "Experiences", href: "#experiences" },
    { label: "Rate Card", href: "#pricing" },
    { label: "Offers", href: "#offers" },
    { label: "Portfolio", href: "#portfolio" },
    { label: "Studio", href: "#contact" },
    { label: "Philosophy", href: "#about" },
  ];

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent('unlock-services-scroll'));
    if (href === '#transformation') {
      window.dispatchEvent(new CustomEvent('reset-hero-transformation'));
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const { business } = STUDIO_CONFIG;

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-espresso-950/90 backdrop-blur-md border-b border-champagne-500/20 py-3 shadow-lg' 
          : 'bg-transparent py-5 sm:py-6'
      }`}
    >
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 flex items-center justify-between">
        
        {/* Brand Wordmark */}
        <a 
          href="#transformation"
          onClick={(e) => handleNavClick(e, '#transformation')}
          className="flex flex-col group focus:outline-none flex-shrink-0 mr-4 min-[1660px]:mr-6"
        >
          <span className="font-serif text-xl sm:text-2xl font-light tracking-[0.25em] uppercase text-champagne-100 group-hover:text-champagne-300 transition-colors">
            BROWN
          </span>
          <span className="text-[9px] font-mono tracking-[0.2em] min-[1660px]:tracking-[0.35em] uppercase text-champagne-500 -mt-1 whitespace-nowrap">
            <span className="min-[1660px]:hidden">BY BHŪMIKA • PUNE</span>
            <span className="hidden min-[1660px]:inline">BY BHŪMIKA • UNISEX SALON PUNE</span>
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-x-4 min-[1660px]:gap-x-7 text-[11px] min-[1660px]:text-xs font-mono tracking-[0.08em] min-[1660px]:tracking-[0.18em] uppercase text-champagne-300/80">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="whitespace-nowrap hover:text-champagne-100 transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-champagne-500 hover:after:w-full after:transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden sm:flex items-center space-x-2 min-[1660px]:space-x-3 flex-shrink-0 ml-4 min-[1660px]:ml-6">
          <a
            href="/dashboard"
            className="hidden min-[1660px]:flex px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-widest whitespace-nowrap glass-panel text-champagne-300 hover:text-champagne-100 hover:border-champagne-500/50 transition-all items-center space-x-1"
            title="Staff & Management Portal"
          >
            <Sparkles className="w-3 h-3 text-champagne-400" />
            <span>Staff Portal</span>
          </a>

          <a
            href={`https://wa.me/${business.contact.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Brown%20by%20Bhumika,%20I%20would%20like%20to%20enquire%20about%20an%20appointment.`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full glass-panel text-champagne-300 hover:text-champagne-100 hover:border-champagne-500/50 transition-all"
            title="Chat on WhatsApp"
            aria-label="Chat on WhatsApp"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
          </a>

          <button
            onClick={() => onBookClick()}
            className="px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest whitespace-nowrap bg-champagne-500 text-espresso-950 font-semibold hover:bg-champagne-400 shadow-md shadow-champagne-500/20 transition-all flex items-center space-x-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book Appointment</span>
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex items-center space-x-2 xl:hidden">
          <button
            onClick={() => onBookClick()}
            className="sm:hidden px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider bg-champagne-500 text-espresso-950 font-semibold"
          >
            Book
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg glass-panel text-champagne-200 border border-champagne-500/30"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-espresso-950/95 backdrop-blur-xl border-b border-champagne-500/20 px-6 py-6 transition-all duration-300">
          <div className="flex flex-col space-y-4 text-sm font-mono tracking-widest uppercase text-champagne-200">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="py-2 border-b border-champagne-500/10 hover:text-champagne-400"
              >
                {link.label}
              </a>
            ))}

            <a
              href="/dashboard"
              className="py-2 text-xs font-mono text-champagne-400 hover:text-champagne-200 flex items-center space-x-2 border-t border-champagne-500/20 pt-3"
            >
              <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
              <span>Atelier Management Portal (/dashboard)</span>
            </a>
          </div>

          <div className="mt-6 pt-4 border-t border-champagne-500/20 flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onBookClick();
              }}
              className="w-full py-3 rounded-full text-xs font-mono uppercase tracking-widest bg-champagne-500 text-espresso-950 font-bold flex items-center justify-center space-x-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>

            <a
              href={`https://wa.me/${business.contact.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Brown%20by%20Bhumika,%20I%20would%20like%20to%20enquire%20about%20an%20appointment.`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-full text-xs font-mono uppercase tracking-widest glass-panel text-champagne-200 flex items-center justify-center space-x-2"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp Concierge</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
