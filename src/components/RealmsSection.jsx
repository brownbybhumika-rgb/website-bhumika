import React, { useState } from 'react';
import { 
  Sparkles, 
  Crown, 
  GraduationCap, 
  Scissors, 
  CheckCircle, 
  Plus, 
  Calendar, 
  ArrowRight,
  ShieldCheck,
  Star,
  Clock
} from 'lucide-react';
import { SALON_DATA } from '../data/salonData';

export default function RealmsSection({ onBookService, onAcademyApply }) {
  const [activeRealmIndex, setActiveRealmIndex] = useState(0);
  const activeRealm = SALON_DATA.realms[activeRealmIndex];

  return (
    <section id="services" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Decorative Glow */}
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-gold-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-gold-500/30 bg-gold-500/10 text-gold-300 text-xs font-mono uppercase tracking-widest mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>The Three Sanctuaries</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-wide">
          Unisex Salon • Bridal Atelier • <br />
          <span className="gold-text-gradient font-serif italic">Cosmetology Academy</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-champagne-200/80">
          Select a domain below to explore services, bespoke bridal rituals, and accredited international beauty courses.
        </p>

        {/* 3 Realm Selector Tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {SALON_DATA.realms.map((realm, idx) => {
            const Icon = idx === 0 ? Scissors : idx === 1 ? Crown : GraduationCap;
            return (
              <button
                key={realm.id}
                onClick={() => setActiveRealmIndex(idx)}
                className={`flex items-center space-x-3 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 border ${
                  activeRealmIndex === idx
                    ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-noir-950 border-gold-400 shadow-xl shadow-gold-500/20 scale-105'
                    : 'bg-noir-900/80 text-champagne-200 border-gold-500/20 hover:border-gold-500/50 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${activeRealmIndex === idx ? 'stroke-[2.5]' : 'text-gold-400'}`} />
                <span>{realm.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Realm Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden mb-12 border border-gold-500/30 glass-panel p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block text-xs font-mono uppercase tracking-widest text-gold-400">
              {activeRealm.servicesCount}
            </span>
            <h3 className="text-2xl sm:text-4xl font-display font-bold text-white">
              {activeRealm.title}
            </h3>
            <p className="text-sm font-serif italic text-gold-300/90">
              {activeRealm.subtitle}
            </p>
            <p className="text-sm text-champagne-200/80 leading-relaxed max-w-xl">
              {activeRealm.description}
            </p>

            {/* Highlights pill tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              {activeRealm.highlights.map((hl, i) => (
                <span 
                  key={i}
                  className="px-3 py-1 rounded-full text-xs bg-noir-950/60 border border-gold-500/20 text-champagne-200 flex items-center space-x-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-gold-400" />
                  <span>{hl}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-gold-500/30 shadow-2xl group">
              <img
                src={activeRealm.image}
                alt={activeRealm.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-noir-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-champagne-200">
                <span className="font-mono text-gold-400">✦ Studio Tier Certified</span>
                <span className="flex items-center text-gold-300 font-semibold">
                  <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400 mr-1" />
                  4.9 Rating
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Services or Courses Display */}
      {activeRealmIndex !== 2 ? (
        /* Salon & Bridal Categories Grid */
        <div className="space-y-12">
          {activeRealm.categories?.map((cat, catIdx) => (
            <div key={catIdx} className="space-y-6">
              <div className="flex items-center space-x-4">
                <h4 className="text-xl font-display font-semibold text-white tracking-wide">
                  {cat.name}
                </h4>
                <div className="flex-1 h-[1px] bg-gradient-to-r from-gold-500/40 to-transparent" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cat.items.map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    className="glass-panel p-6 rounded-2xl border-gold-500/20 hover:border-gold-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-gold-500/10 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h5 className="text-base font-semibold text-white group-hover:text-gold-300 transition-colors">
                          {item.name}
                        </h5>
                        <span className="text-base font-mono font-bold text-gold-400 whitespace-nowrap">
                          {item.price}
                        </span>
                      </div>
                      <p className="text-xs text-champagne-300/70 mb-4 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gold-500/10 text-xs">
                      <span className="text-slate-400 font-mono flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1 text-gold-400" />
                        {item.duration}
                      </span>
                      <button
                        onClick={() => onBookService(item.name, item.price)}
                        className="px-3.5 py-1.5 rounded-lg border border-gold-500/30 bg-gold-500/10 hover:bg-gold-500 text-gold-300 hover:text-noir-950 font-semibold transition-all flex items-center space-x-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Select Service</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Academy Accredited Courses Grid */
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-2xl font-display font-semibold text-white">
                Accredited Professional Programs
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                CIDESCO & Govt of India Skill Council Aligned • Vanity Kit Included
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {activeRealm.courses?.map((course) => (
              <div
                key={course.id}
                className="glass-panel p-6 sm:p-8 rounded-3xl border-gold-500/30 hover:border-gold-500/60 transition-all flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono uppercase bg-gold-500/20 text-gold-300 border border-gold-500/30">
                    {course.level}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-500/30">
                    {course.seatsLeft} Seats Left for Next Batch
                  </span>
                </div>

                <div>
                  <h5 className="text-xl font-display font-bold text-white group-hover:text-gold-300 transition-colors">
                    {course.title}
                  </h5>

                  <div className="flex items-center space-x-4 my-3 text-xs font-mono text-gold-400">
                    <span className="flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1" />
                      {course.duration}
                    </span>
                    <span>•</span>
                    <span className="text-white font-bold text-sm">
                      {course.fee}
                    </span>
                  </div>

                  <p className="text-xs text-champagne-200/80 leading-relaxed mb-6">
                    {course.overview}
                  </p>

                  {/* Modules Accordion / List */}
                  <div className="space-y-2 mb-6">
                    <p className="text-[11px] font-mono uppercase text-gold-400/90 font-semibold tracking-wider">
                      Key Curriculum Modules:
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {course.modules.slice(0, 4).map((mod, mi) => (
                        <li key={mi} className="flex items-center space-x-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-gold-400 flex-shrink-0" />
                          <span>{mod}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-gold-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-[11px] font-mono text-slate-400">
                    ✦ {course.nextBatch}
                  </span>
                  <button
                    onClick={() => onAcademyApply(course.title, course.fee)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-500 via-gold-400 to-gold-600 text-noir-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 transition shadow-md flex items-center justify-center space-x-2"
                  >
                    <span>Apply for Batch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
