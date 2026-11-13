import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Menu, X, ArrowRight } from 'lucide-react';
import { salonAudio } from '../utils/audioEngine';

export default function MinimalNavbar({ onBookClick }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSound = () => {
    const active = salonAudio.toggle();
    setIsPlayingAudio(active);
  };

  const navLinks = [
    { label: '3D Installation', href: '#hero-3d' },
    { label: 'Salon Plan', href: '#salon-plan' },
    { label: 'Transformations', href: '#transformations' },
    { label: 'Bridal Atelier', href: '#bridal' },
    { label: 'Academy', href: '#academy' },
    { label: 'Atelier Details', href: '#location' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
      isScrolled 
        ? 'bg-noir-950/80 backdrop-blur-xl border-b border-white/10 py-3.5' 
        : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        
        {/* Brand */}
        <a href="#hero-3d" className="space-y-0.5">
          <span className="font-display font-light text-lg sm:text-xl tracking-widest text-white block">
            BHŪMIKA
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/50 block">
            Haute Salon • Bridal • Academy
          </span>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center space-x-8 text-xs font-mono uppercase tracking-widest text-white/70">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-white transition-colors relative py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right CTA */}
        <div className="flex items-center space-x-3">
          
          {/* Ambient Sound Toggle */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-full border text-xs font-mono transition flex items-center space-x-1.5 ${
              isPlayingAudio 
                ? 'bg-white text-black border-white' 
                : 'bg-white/[0.04] border-white/10 text-white/60 hover:text-white'
            }`}
            title="Toggle Ambient Lounge Soundscape"
          >
            {isPlayingAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Book Chair */}
          <button
            onClick={onBookClick}
            className="hidden sm:flex items-center space-x-2 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition shadow-sm"
          >
            <span>Reserve Chair</span>
          </button>

          {/* Mobile Menu */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-white"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>

      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-noir-950/95 backdrop-blur-2xl border-b border-white/10 px-6 py-6 space-y-4">
          <nav className="flex flex-col space-y-3 font-mono text-xs uppercase tracking-widest text-white/70">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="hover:text-white py-1.5 border-b border-white/5"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            onClick={() => {
              setMenuOpen(false);
              onBookClick();
            }}
            className="w-full py-3 rounded-xl bg-white text-black font-semibold text-xs uppercase tracking-wider text-center"
          >
            Reserve VIP Chair
          </button>
        </div>
      )}
    </header>
  );
}
