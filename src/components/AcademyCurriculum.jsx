import React from 'react';
import { GraduationCap, Download, Check, BookOpen, Clock, Users, ArrowRight } from 'lucide-react';
import { SALON_DATA } from '../data/salonData';

export default function AcademyCurriculum({ onApplyCourse }) {
  const courses = [
    {
      title: "Master Diploma in Professional Cosmetology",
      duration: "6 Months • Comprehensive",
      fee: "₹1,85,000",
      seats: "4 Seats Left",
      desc: "Our flagship program covering European haircutting architecture, color chemistry, high-definition bridal artistry, dermatology, and luxury salon business management.",
      curriculum: [
        "Hair Trichology, Scalp Biology & Diagnostic",
        "French Shears Ergonomics & Geometric Layering",
        "Advanced Color Chemistry, Balayage & Glazing",
        "HD Airbrush 24H Waterproofing Mastery",
        "12 Regional Bridal Draping Styles",
        "Salon Operations & Client Psychology"
      ]
    },
    {
      title: "Advanced Bridal & Celebrity Makeup Artistry",
      duration: "8 Weeks • Professional",
      fee: "₹85,000",
      seats: "3 Seats Left",
      desc: "Master high-definition airbrush bridal makeup, regional Indian wedding aesthetics, and camera-ready waterproofing for destination weddings and editorial shoots.",
      curriculum: [
        "Skin Undertone Analysis & 4K Color Theory",
        "Airbrush Gun Calibration & Airflash Base",
        "Cut-Creases, Halo Eyes & Arabic Wings",
        "Saree & Dupatta Draping Architecture",
        "Live Wedding Simulation Exam with Models"
      ]
    },
    {
      title: "Precision Haircutting & Color Specialist",
      duration: "6 Weeks • Intensive",
      fee: "₹65,000",
      seats: "5 Seats Left",
      desc: "Designed for stylists seeking European precision dry cutting, geometric angles, Russian volume blowouts, and commercial balayage placement.",
      curriculum: [
        "Angles, Elevation & Overdirection Mastery",
        "Texturizing Shears & Razor Sculpting",
        "Foil Placement & Seamless Balayage Blending",
        "Toner Formulations & Neutralizing Chemistry"
      ]
    }
  ];

  return (
    <section id="academy" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto border-t border-white/10">
      
      {/* Header */}
      <div className="max-w-3xl mb-16">
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/50 block mb-3">
          The Educational Wing
        </span>
        <h2 className="text-3xl sm:text-5xl font-display font-light text-white tracking-tight">
          Bhūmika International <br />
          <span className="italic font-serif text-white/80">Cosmetology Academy</span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-white/60 leading-relaxed font-sans max-w-2xl">
          CIDESCO-aligned curriculum, 100% live model practice, and a complete professional vanity kit included with every enrollment.
        </p>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {courses.map((course, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-white/15 bg-white/[0.02] p-8 flex flex-col justify-between hover:border-white/40 transition-all duration-300 group"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs text-white/50">
                  {course.duration}
                </span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/10 text-white font-medium">
                  {course.seats}
                </span>
              </div>

              <h3 className="text-xl font-display font-light text-white mb-2">
                {course.title}
              </h3>

              <p className="text-2xl font-mono font-bold text-white mb-4">
                {course.fee}
              </p>

              <p className="text-xs text-white/60 leading-relaxed mb-6 font-sans">
                {course.desc}
              </p>

              <div className="space-y-2 pt-4 border-t border-white/10">
                <span className="font-mono text-[11px] text-white/40 uppercase tracking-wider block mb-2">
                  Curriculum Highlights:
                </span>
                {course.curriculum.map((item, ci) => (
                  <div key={ci} className="flex items-start space-x-2 text-xs text-white/80">
                    <Check className="w-3.5 h-3.5 text-white/40 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => onApplyCourse(course.title)}
              className="w-full mt-8 py-3 rounded-xl bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition shadow-lg flex items-center justify-center space-x-2"
            >
              <span>Apply for Batch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Academy Perks Banner */}
      <div className="rounded-2xl border border-white/15 bg-white/[0.02] p-8 sm:p-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center sm:text-left">
          <div className="space-y-2">
            <p className="font-mono text-3xl font-light text-white">₹45,000</p>
            <p className="font-mono text-xs uppercase tracking-wider text-white/50">Vanity Kit Included</p>
            <p className="text-xs text-white/60">Professional Japanese shears, airbrush compressor, and branded brush suite.</p>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-3xl font-light text-white">40+ Models</p>
            <p className="font-mono text-xs uppercase tracking-wider text-white/50">Live Model Training</p>
            <p className="text-xs text-white/60">Hands-on practice on diverse skin tones, hair types, and bridal silhouettes.</p>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-3xl font-light text-white">CIDESCO</p>
            <p className="font-mono text-xs uppercase tracking-wider text-white/50">Global Credential</p>
            <p className="text-xs text-white/60">International accreditation valid across 33+ countries worldwide.</p>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-3xl font-light text-white">100%</p>
            <p className="font-mono text-xs uppercase tracking-wider text-white/50">Placement Support</p>
            <p className="text-xs text-white/60">Direct interview placements in luxury salons, film crews, and bridal agencies.</p>
          </div>
        </div>
      </div>

    </section>
  );
}
