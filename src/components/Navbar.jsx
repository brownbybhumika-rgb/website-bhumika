import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Menu, 
  X, 
  Volume2, 
  VolumeX, 
  PhoneCall, 
  Scissors, 
  Crown, 
  GraduationCap 
} from 'lucide-react';
import { salonAudio } from '../utils/audioEngine';
import { SALON_DATA } from '../data/salonData';

export default function Navbar({ onBookClick, onAcademyClick }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSound = () => {
    const playing = salonAudio.toggle();
    setIsAudioPlaying(playing);
  };

  const navLinks = [
    { label: '3D Experience', href: '#hero-experience' },
    { label: 'Transformations', href: '#transformations' },
    { label: 'Sanctuaries', href: '#services' },
    { label: 'Lookbook', href: '#lookbook' },
    { label: 'Academy', href: '#academy-details' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
      isScrolled 
        ? 'bg-noir-950/85 backdrop-blur-xl border-b border-gold-500/20 py-3 shadow-2xl' 
        : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        
        {/* Brand Logo */}
        <a href="#hero-experience" className="flex items-center space-x-3 group">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gold-600 via-gold-400 to-roseGold-400 p-[1px] shadow-lg shadow-gold-500/20">
            <div className="w-full h-full rounded-full bg-noir-950 flex items-center justify-center">
              <span className="font-display font-bold text-xs text-gold-300">BH</span>
            </div>
          </div>
          <div>
            <span className="font-display font-bold text-lg sm:text-xl tracking-widest text-white group-hover:text-gold-300 transition-colors">
              BHŪMIKA
            </span>
            <span className="hidden sm:block text-[9px] tracking-[0.25em] uppercase text-gold-400/80 font-mono -mt-1">
              Haute Salon • Bridal • Academy
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-7 text-xs font-mono tracking-wider uppercase text-champagne-200">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-gold-400 transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-gold-400 hover:after:w-full after:transition-all after:duration-300"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Action Icons: Audio toggle & VIP Button */}
        <div className="flex items-center space-x-3">
          
          {/* Ambient Salon Audio Toggle */}
          <button
            onClick={toggleSound}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all ${
              isAudioPlaying 
                ? 'bg-gold-500/20 border-gold-400 text-gold-300 shadow-md shadow-gold-500/20' 
                : 'bg-noir-900/60 border-gold-500/20 text-slate-400 hover:text-white'
            }`}
            title="Toggle Luxury Ambient Spa Soundscape"
          >
            {isAudioPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-gold-400 animate-pulse" />
                <span className="hidden sm:inline-block text-[10px]">Spa Lounge ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="hidden sm:inline-block text-[10px]">Spa Sound</span>
              </>
            )}
          </button>

          {/* Reserve VIP Button */}
          <button
            onClick={onBookClick}
            className="hidden sm:flex items-center space-x-2 px-4 py-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-gold-600 text-noir-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 transition shadow-lg shadow-gold-500/20"
          >
            <Sparkles className="w-3.5 h-3.5 fill-noir-950" />
            <span>Book VIP</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden w-9 h-9 rounded-xl bg-noir-900 border border-gold-500/30 flex items-center justify-center text-champagne-200 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-noir-950/95 backdrop-blur-2xl border-b border-gold-500/30 px-6 py-6 space-y-4">
          <nav className="flex flex-col space-y-3 text-sm font-mono tracking-wider uppercase text-champagne-200">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-gold-400 transition-colors py-1 border-b border-slate-800/60"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-4 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onBookClick();
              }}
              className="w-full py-3 rounded-xl bg-gold-500 text-noir-950 font-bold text-xs uppercase tracking-widest text-center"
            >
              Book VIP Transformation
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onAcademyClick();
              }}
              className="w-full py-2.5 rounded-xl border border-gold-500/40 text-gold-300 font-medium text-xs uppercase tracking-wider text-center"
            >
              Apply to Academy
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
