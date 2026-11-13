export const SALON_DATA = {
  brand: {
    name: "BHŪMIKA",
    subtitle: "Haute Unisex Salon • Bespoke Bridal Atelier • International Academy",
    tagline: "Where Couture Hair Architecture Meets Transformative Beauty",
    experienceYears: "14+",
    transformationsDone: "18,500+",
    studentsGraduated: "2,400+",
    rating: "4.9",
    reviewCount: "1,420+",
    phone: "+91 98765 43210",
    whatsapp: "+919876543210",
    email: "concierge@bhumikabeauty.com",
    address: "Atelier No. 4, Grand Emporio Avenue, Bandra West, Mumbai 400050",
    hours: "Tuesday – Sunday: 10:00 AM – 9:00 PM (Monday by VIP appointment only)"
  },

  // Before & After Transformation Sets
  transformations: [
    {
      id: "couture-hair",
      title: "Couture Balayage & Silk Haircraft",
      category: "Hair Transformation",
      beforeImage: "/images/transformation-before.jpg",
      afterImage: "/images/transformation-after.jpg",
      description: "From flat, untreated textures to multi-dimensional caramel sun-kissed balayage with high-gloss keratin botox infusion.",
      duration: "4.5 Hours",
      masterArtist: "Bhumika & Senior Color Team",
      productsUsed: "Olaplex No. 1 & 2, Wella Koleston Perfect, Kérastase Fusio-Dose",
      tag: "Signature Look"
    },
    {
      id: "royal-bridal",
      title: "Royal Rajwada Heritage Bridal",
      category: "Bridal Couture",
      beforeImage: "/images/transformation-before.jpg",
      afterImage: "/images/bridal-royal.jpg",
      description: "Flawless HD airbrush complexion with sculpted contouring, 24K gold foil leaf detailing, and regal jewel-adorned bridal bun.",
      duration: "3.5 Hours",
      masterArtist: "Bhumika (Master Bridal Couturier)",
      productsUsed: "Dior Backstage Airflash, Charlotte Tilbury, Huda Beauty Rose Gold",
      tag: "Most Requested"
    },
    {
      id: "editorial-brunette",
      title: "Modern European Textured Bob & Glow",
      category: "Unisex Styling",
      beforeImage: "/images/transformation-mid.jpg",
      afterImage: "/images/transformation-after.jpg",
      description: "Precision French-layer haircut with curtain fringes, velvet gloss glaze, and luminous glass-skin aesthetic.",
      duration: "2.5 Hours",
      masterArtist: "Senior Creative Director",
      productsUsed: "L'Oréal Professionnel Metal Detox, Moroccanoil Treatment",
      tag: "Trending"
    },
    {
      id: "men-editorial",
      title: "Executive Fade & Beard Architecture",
      category: "Men's Lounge",
      beforeImage: "/images/transformation-before.jpg",
      afterImage: "/images/men-grooming.jpg",
      description: "Low skin drop fade paired with sharp straight-razor beard sculpt, charcoal clay detox, and ozone beard steam.",
      duration: "1.5 Hours",
      masterArtist: "Master Barber Marco",
      productsUsed: "American Crew, Truefitt & Hill 1805 Oil",
      tag: "Men's Luxury"
    }
  ],

  // 3 Core Realms
  realms: [
    {
      id: "unisex-salon",
      title: "Haute Unisex Salon",
      subtitle: "Bespoke Hair, Color Chemistry & Aesthetic Spa",
      description: "A sanctuary where European precision styling meets personalized hair wellness. From molecular repair treatments to bespoke hair coloring.",
      image: "/images/salon-interior.jpg",
      servicesCount: "32+ Services",
      highlights: ["Molecular K18 & Olaplex Infusions", "French Balayage & Foilyage", "Japanese Scalp Oxygen Spa", "Men's Executive Barbering Lounge"],
      categories: [
        {
          name: "Hair Architecture & Styling",
          items: [
            { name: "Couture Haircut & Blow-dry (Stylist Bhumika)", price: "₹3,500", duration: "60 mins", desc: "Consultation, custom silhouette cut, shampoo spa & luxury styling" },
            { name: "Senior Stylist Creative Haircut", price: "₹2,200", duration: "45 mins", desc: "Texture cutting, thermal finish & scalp massage" },
            { name: "Men's Precision Fade & Styling", price: "₹1,400", duration: "40 mins", desc: "Skin taper or drop fade, hot towel finish & matte paste" },
            { name: "Signature Bouncy Hollywood Blowout", price: "₹1,800", duration: "45 mins", desc: "Thermal ceramic roller set with diamond shine serum" }
          ]
        },
        {
          name: "Color Laboratory & Balayage",
          items: [
            { name: "Bespoke French Balayage / Ombré", price: "₹9,500+", duration: "210 mins", desc: "Hand-painted dimensional highlights, gloss toner & K18 treatment" },
            { name: "Global Color & Illumina Gloss", price: "₹5,500+", duration: "120 mins", desc: "Ammonia-free radiant full root-to-tip enrichment" },
            { name: "Face-Framing Money Piece & Toning", price: "₹4,200", duration: "90 mins", desc: "Brightening accent contour around the face" }
          ]
        },
        {
          name: "Hair Healing & Rejuvenation",
          items: [
            { name: "Organic Keratin Gold Botox Infusion", price: "₹8,500+", duration: "180 mins", desc: "Frizz-free glass hair for 4-6 months with botanical collagen" },
            { name: "Japanese Oxygen Scalp Detox Spa", price: "₹3,800", duration: "75 mins", desc: "Micro-mist exfoliation, ultrasound serum penetration & massage" }
          ]
        }
      ]
    },
    {
      id: "bridal-atelier",
      title: "Bespoke Bridal Atelier",
      subtitle: "HD Airbrush, Regal Draping & Celebrity Bridal Care",
      description: "Your wedding day is your runway. Every bride receives a private VIP green room, bespoke consultation, custom jewelry placement, and camera-ready waterproofing.",
      image: "/images/bridal-glam.jpg",
      servicesCount: "Signature Packages",
      highlights: ["16-Hour Waterproof HD Airbrush", "Dupatta & Saree Draping Architects", "High-Jewellery Styling Assistance", "On-Location / Destination Crew"],
      categories: [
        {
          name: "Bridal Signature Suites",
          items: [
            { name: "The Imperial Royal Bride (Master Artist Bhumika)", price: "₹45,000", duration: "4 Hours", desc: "Bespoke HD Airbrush, couture hair styling with fresh floral/jewel setting, luxury lashes, luxury prep facial & 3 dupatta draping styles" },
            { name: "Senior Celebrity Bridal Suite", price: "₹32,000", duration: "3.5 Hours", desc: "Ultra-HD Makeup, bridal updo, premium mink lashes, draping & groom touch-up" },
            { name: "Cocktail / Sangeet Glamour Makeover", price: "₹18,000", duration: "2.5 Hours", desc: "Editorial glam, dramatic smoky/cut-crease eyes, Hollywood waves or sleek pony" },
            { name: "Destination Wedding Full Entourage (Per Day)", price: "Custom Quote", duration: "Full Day", desc: "Complete team travel for bride, groom, mother of bride and bridal party" }
          ]
        }
      ]
    },
    {
      id: "academy",
      title: "Bhūmika International Academy",
      subtitle: "CIDESCO & Govt-Certified Cosmetology Masterclasses",
      description: "Empowering the next generation of celebrity makeup artists, salon entrepreneurs, and hair masters. Hands-on vanity training with real models and international curriculum.",
      image: "/images/academy-training.jpg",
      servicesCount: "4 Accredited Courses",
      highlights: ["100% Practical Model Training", "Complete Vanity Kit Worth ₹45,000 Included", "CIDESCO & Skill India Certification", "100% Placement & Studio Launch Support"],
      courses: [
        {
          id: "master-cosmetology",
          title: "Master Diploma in Professional Cosmetology",
          level: "Comprehensive • Beginner to Pro",
          duration: "6 Months (Full-Time / Weekend)",
          fee: "₹1,85,000",
          seatsLeft: 4,
          nextBatch: "Starts 15th of Next Month",
          overview: "The most comprehensive cosmetology program in the country covering advanced hair architecture, chemical coloring, bridal artistry, dermatology fundamentals, and salon management.",
          modules: [
            "Hair Science, Trichology & Anatomy",
            "Precision Hair Cutting, Scissor Ergonomics & Layering",
            "Advanced Color Chemistry (Balayage, Color Correction)",
            "Chemical Texturizing (Keratin, Rebonding, Botox)",
            "HD & Airbrush Bridal Makeup Mastery",
            "Editorial, Fantasy & SFX Photography Makeup",
            "Salon Operations, Client Psychology & Instagram Growth"
          ]
        },
        {
          id: "pro-bridal-artistry",
          title: "Advanced Bridal & Celebrity Makeup Artistry",
          level: "Intermediate • Professional",
          duration: "8 Weeks (Mon - Thu)",
          fee: "₹85,000",
          seatsLeft: 3,
          nextBatch: "Starts 1st of Next Month",
          overview: "Master the art of high-definition airbrush bridal makeup, regional Indian bridal aesthetics (North Indian, South Indian, Christian, Muslim), and high-fashion editorial looks.",
          modules: [
            "Color Theory & Skin Undertone Matching",
            "Airbrush Gun Mechanics & 24H Waterproofing",
            "Eye Artistry: Cut Creases, Halo Eyes & Arabic Wings",
            "Advanced Saree & Dupatta Draping (12+ styles)",
            "Live Wedding Simulation Exam with Celebrity Models"
          ]
        },
        {
          id: "hair-sculptor",
          title: "International Hair Cutting & Color Specialist",
          level: "Salon Stylists & Beginners",
          duration: "6 Weeks (Intensive)",
          fee: "₹65,000",
          seatsLeft: 6,
          nextBatch: "Starts 20th of Next Month",
          overview: "Learn European dry cutting, geometric angles, Russian volume blowouts, and commercial balayage formulas from global guest artists.",
          modules: [
            "Angles, Elevation & Overdirection Mastery",
            "Texturizing Shears & Razor Sculpting",
            "Foil Placement Patterns & Seamless Blending",
            "Toner Formulations & Neutralizing Chemistry"
          ]
        },
        {
          id: "nail-tech",
          title: "Master Nail Extension & 3D Nail Artistry",
          level: "Specialist Certification",
          duration: "3 Weeks",
          fee: "₹35,000",
          seatsLeft: 5,
          nextBatch: "Rolling Admissions",
          overview: "From Russian e-file manicures to acrylic extensions, chrome finishes, and encapsulations.",
          modules: [
            "Nail Anatomy, Sanitation & E-File Precision",
            "Polygel, Acrylic & Gel Extension Sculpting",
            "3D Encapsulation, Ombré & French Reversal"
          ]
        }
      ]
    }
  ],

  // Interactive Lookbook Items
  lookbook: [
    {
      id: 1,
      title: "Royal Kundan Crimson Bride",
      category: "Bridal",
      image: "/images/bridal-royal.jpg",
      stylist: "Bhumika",
      tags: ["HD Airbrush", "Kundan Bun", "24K Foil"]
    },
    {
      id: 2,
      title: "Caramel Honey Sunburst Balayage",
      category: "Salon",
      image: "/images/balayage-hair.jpg",
      stylist: "Elena Vance",
      tags: ["Balayage", "Olaplex", "Gloss Tone"]
    },
    {
      id: 3,
      title: "Studio Hair Transformation",
      category: "Transformation",
      image: "/images/transformation-after.jpg",
      stylist: "Creative Director",
      tags: ["Transformation", "Silk Press", "Editorial"]
    },
    {
      id: 4,
      title: "Executive Modern Textured Fade",
      category: "Men",
      image: "/images/men-grooming.jpg",
      stylist: "Marco Rossi",
      tags: ["Low Fade", "Beard Sculpt", "Hot Towel"]
    },
    {
      id: 5,
      title: "Rose Gold Runway Glamour",
      category: "Bridal",
      image: "/images/bridal-glam.jpg",
      stylist: "Bhumika",
      tags: ["Monochrome", "Glass Skin", "Editorial"]
    },
    {
      id: 6,
      title: "Student Live Model Exam Day",
      category: "Academy",
      image: "/images/academy-training.jpg",
      stylist: "Academy Batch #34",
      tags: ["Live Vanity", "Practical Exam", "Graduation"]
    }
  ],

  // Testimonials
  testimonials: [
    {
      id: 1,
      name: "Ananya Singhania",
      role: "Royal Destination Bride (Udaipur)",
      comment: "Bhumika did my makeup for all 3 days in Udaipur. In 40-degree heat, my makeup didn't budge an inch! She understood my vision of soft regal elegance and elevated it beyond my wildest dreams.",
      rating: 5,
      service: "Master Royal Bridal Suite"
    },
    {
      id: 2,
      name: "Rohan Deshmukh",
      role: "Tech Founder & Groom",
      comment: "Finding a unisex salon that genuinely treats men's hair with equal mastery is rare. The beard architecture and scalp treatment are pure therapy. Wouldn't trust anyone else before major events.",
      rating: 5,
      service: "Executive Groom Suite"
    },
    {
      id: 3,
      name: "Simran Kaur",
      role: "Academy Graduate • Now Salon Owner",
      comment: "Enrolling in the 6-Month Cosmetology Diploma changed my life. We practiced on 40+ live models. Today I run my own luxury studio in Chandigarh and generate ₹5L+ monthly. Thank you Bhumika Ma'am!",
      rating: 5,
      service: "Master Diploma in Cosmetology"
    }
  ],

  // Stylists
  team: [
    {
      name: "Bhumika Sharma",
      title: "Founder & Creative Director",
      experience: "15 Years",
      specialty: "High-Fashion Editorial & Royal Bridal",
      avatar: "/images/makeup-artist.jpg"
    },
    {
      name: "Elena Vance",
      title: "Head of Color Chemistry",
      experience: "10 Years (Trained in Paris)",
      specialty: "Balayage, Color Correction, Blonding",
      avatar: "/images/transformation-after.jpg"
    },
    {
      name: "Marco Rossi",
      title: "Master Barber & Men's Director",
      experience: "8 Years (Milan & Mumbai)",
      specialty: "Precision Fades, Beard Sculpting",
      avatar: "/images/men-grooming.jpg"
    }
  ]
};
