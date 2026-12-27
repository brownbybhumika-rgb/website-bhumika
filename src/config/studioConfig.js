/**
 * BROWN BY BHUMIKA - CENTRAL STUDIO CONFIGURATION
 * 
 * Official rates and services transcribed directly from the verified
 * Brown by Bhumika Studio Rate Card.
 * 
 * UNISEX SALON | HAIR | SKIN | NAILS | MAKEUP
 * LOOK GOOD • FEEL GOOD • BE YOU
 */

export const STUDIO_CONFIG = {
  // 1. BUSINESS PROFILE
  business: {
    name: "Brown by Bhumika",
    brandShort: "BROWN",
    category: "Luxury Beauty Studio & Unisex Salon",
    tagline: "Look Good • Feel Good • Be You",
    subtitle: "Unisex Salon | Hair | Skin | Nails | Makeup",
    locationName: "Goodluck Chowk, Deccan Gymkhana, Pune",
    address: {
      street: "Goodluck Chowk, Ferguson College Road",
      locality: "Pulachi Wadi, Deccan Gymkhana",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411004",
      country: "India",
      full: "Goodluck Chowk, Ferguson College Road, Pulachi Wadi, Deccan Gymkhana, Pune, Maharashtra 411004, India"
    },
    googleBusiness: {
      rating: 5.0,
      reviewCount: 19,
      badgeText: "5.0 ★ Google Verified Profile",
      closingTime: "8:00 PM",
      openingHoursText: "Tue – Sun: 10:00 AM – 8:00 PM (Monday: By VIP Appointment)",
      mapsUrl: "https://maps.google.com/?cid=15154830286146523998",
      embedQuery: "Goodluck Chowk, Ferguson College Road, Deccan Gymkhana, Pune"
    },
    contact: {
      phone: "+91 86690 78497",
      phoneFormatted: "+91 86690 78497",
      whatsapp: "+918669078497",
      email: "atelier@brownbybhumika.com",
      instagramHandle: "@brownbybhumika",
      instagramArtistHandle: "@bhumikapatelartistry",
      instagramUrl: "https://instagram.com/brownbybhumika",
      instagramArtistUrl: "https://www.instagram.com/bhumikapatelartistry"
    },
    rateCardImage: "/images/rate-card.jpg"
  },

  // 2. HERO SCROLL TRANSFORMATION TIMELINE (Updated Flow Bridal Salon Video)
  transformationTimeline: [
    {
      id: "stage-1",
      stageNumber: "01",
      title: "NATURAL GRACE",
      subtitle: "The Salon Arrival",
      timeRange: "0.0s – 2.5s",
      startSec: 0,
      endSec: 2.5,
      description: "An Indian woman seated in our Deccan Gymkhana salon atelier with natural wavy hair and minimal makeup.",
      editorialQuote: "Every bride's journey begins with understanding her natural bone structure and grace.",
      image: "/images/stage-natural.jpg",
      tags: ["Salon Arrival", "Natural Canvas", "Consultation"]
    },
    {
      id: "stage-2",
      stageNumber: "02",
      title: "THE ART OF DETAIL",
      subtitle: "Haute Makeup Artistry",
      timeRange: "2.5s – 5.5s",
      startSec: 2.5,
      endSec: 5.5,
      description: "Close-up eye contouring, delicate brushwork, defined liner, and radiant complexion sculpting.",
      editorialQuote: "Precision eye artistry and camera-calibrated complexion sculpting.",
      image: "/images/stage-haircut.jpg",
      tags: ["Haute Makeup", "Eye Contouring", "Sculpted Glow"]
    },
    {
      id: "stage-3",
      stageNumber: "03",
      title: "THE ROYAL VEIL",
      subtitle: "Veil & Jewelry Draping",
      timeRange: "5.5s – 8.0s",
      startSec: 5.5,
      endSec: 8.0,
      description: "Delicate sheer crimson embroidered veil draping, heirloom maang tikka, and heritage bridal jewelry.",
      editorialQuote: "Draped in sheer embroidery, temple gold jewelry, and royal poise.",
      image: "/images/stage-bridal.jpg",
      tags: ["Veil Draping", "Heritage Gold", "Maang Tikka"]
    },
    {
      id: "stage-4",
      stageNumber: "04",
      title: "THE BRIDAL REVEAL",
      subtitle: "Signature Metamorphosis",
      timeRange: "8.0s – 10.0s",
      startSec: 8.0,
      endSec: 10.0,
      description: "The royal Indian bride revealed in full bridal lehenga and glowing elegance inside the salon.",
      editorialQuote: "Look Good • Feel Good • Be You. Your transformation starts at Goodluck Chowk, Pune.",
      image: "/images/stage-reveal.jpg",
      tags: ["The Reveal", "Royal Bride", "Book Now"]
    }
  ],

  // 3. ABOUT SECTION
  about: {
    headline: "Look Good. Feel Good. Be You.",
    subheadline: "A luxury beauty sanctuary on Ferguson College Road, Deccan Gymkhana, Pune.",
    philosophy: "At Brown by Bhumika, luxury is an effortless reflection of your authentic self. Located at Goodluck Chowk in Pune, our unisex studio combines expert hair architecture, clinical dermal facials, precision lipo waxing, and bespoke bridal artistry in an intimate, elevated environment.",
    paragraphs: [
      "Founded by Bhumika, our studio is dedicated to high-standard unisex salon services, from Creative Director haircuts and French Balayage to Korean Glow and Hydra Facials.",
      "Every experience is personal, unhurried, and rooted in transparent excellence — whether you are visiting for routine grooming, restorative Nashi hair rituals, or a full bridal transformation."
    ],
    pillars: [
      {
        title: "Creative Director Haircraft",
        description: "Precision cuts, bespoke French Balayage, and restorative Nashi Filler Therapy."
      },
      {
        title: "Advanced Skin & Facials",
        description: "Hydra Facial, Korean Glow, Kanpeki, and O3 clarifying protocols."
      },
      {
        title: "Complete Unisex Care",
        description: "Dedicated men's grooming, RICA waxing, peel-off, and Pedilogix nail rituals."
      }
    ]
  },

  // 4. CURATED SALON HIGHLIGHTS (Clean & concise, no lengthy paragraphs)
  servicesHighlights: [
    {
      id: "balayage",
      name: "Balayage",
      category: "Hair Color",
      price: "₹6,500**",
      badge: "Signature Color",
      image: "/images/service-balayage.jpg"
    },
    {
      id: "creative-female-cut",
      name: "Female Haircut (Creative Director)",
      category: "Hair Styling",
      price: "₹1,500",
      badge: "Bhumika Signature",
      image: "/images/service-haircut.jpg"
    },
    {
      id: "hydra-facial",
      name: "Hydra Facial",
      category: "Skin & Facials",
      price: "₹4,000",
      badge: "Clinical Radiance",
      image: "/images/service-facial.jpg"
    },
    {
      id: "korean-glow",
      name: "Korean Glow Facial",
      category: "Skin & Facials",
      price: "₹4,000",
      badge: "Glass Skin Effect",
      image: "/images/service-facial.jpg"
    },
    {
      id: "nashi-filler",
      name: "Nashi Filler Therapy",
      category: "Treatments",
      price: "₹2,600**",
      badge: "Restorative Ritual",
      image: "/images/service-treatment.jpg"
    },
    {
      id: "highlights-full",
      name: "Highlights (Full Head)",
      category: "Hair Color",
      price: "₹7,000**",
      badge: "Multi-Tonal",
      image: "/images/service-balayage.jpg"
    },
    {
      id: "keratin",
      name: "Keratin Treatment",
      category: "Treatments",
      price: "₹7,000**",
      badge: "Smooth Silk",
      image: "/images/service-treatment.jpg"
    },
    {
      id: "bombini-pedicure",
      name: "Bombini Pedicure",
      category: "Nails & Care",
      price: "₹1,450",
      badge: "Foot Rejuvenation",
      image: "/images/service-pedicure.jpg"
    },
    {
      id: "male-grooming",
      name: "Male Haircut & Beard Architecture",
      category: "Men's Concept",
      price: "₹700 + ₹450",
      badge: "Executive Men",
      image: "/images/service-mens.jpg"
    }
  ],

  // 4B. CLUBBED SERVICE COLLECTIONS (Curated from the official printed rate card)
  // Each collection represents an authentic department club with starting rates, inclusions & full sub-tariff
  clubbedServices: [
    {
      id: "club-ladies-hair",
      title: "Ladies' Haircut & Blowdry",
      department: "Haircut & Styling",
      startingPrice: "Starts ₹400",
      priceRange: "₹400 – ₹1,000",
      tagline: "Precision layered styling, round brush volume blowout & purifying cleanse",
      image: "/images/service-haircut.jpg",
      video: "/videos/service-haircut.mp4",
      highlight: true,
      serviceCount: 5,
      services: [
        { name: "Ladies Haircut", price: "₹1,000", desc: "Consultation, precision wash, cut & style" },
        { name: "Blowdry", price: "₹600 onwards", desc: "Volume, sleek or waves round brush blowout" },
        { name: "Wash & Blast Dry", price: "₹400", desc: "Quick purifying cleanse & blast dry" },
        { name: "Child Haircut (Female)", price: "₹500", desc: "Gentle styling for young girls" },
        { name: "Child Haircut (Male)", price: "₹400", desc: "Neat modern scissor & clipper cut" }
      ]
    },
    {
      id: "club-creative-director",
      title: "Creative Director Bhumika Signature",
      department: "Creative Director",
      startingPrice: "Starts ₹500",
      priceRange: "₹500 – ₹1,500",
      tagline: "Bespoke hair architecture sculpted personally by Creative Director Bhumika",
      image: "/images/service-creativedirector.jpg",
      video: "/videos/service-creativedirector.mp4",
      highlight: true,
      serviceCount: 4,
      services: [
        { name: "Female Haircut (Creative Director)", price: "₹1,500", desc: "Signature structural cut & couture finish" },
        { name: "Male Haircut (Creative Director)", price: "₹1,000", desc: "Precision silhouette tailoring" },
        { name: "Child Haircut Female (Bhumika)", price: "₹600", desc: "Custom younger profile shaping" },
        { name: "Child Haircut Male (Bhumika)", price: "₹500", desc: "Signature styling for boys" }
      ]
    },
    {
      id: "club-balayage-color",
      title: "Color Classics & French Balayage",
      department: "Color Classics",
      startingPrice: "Starts ₹1,200",
      priceRange: "₹1,200 – ₹7,000**",
      tagline: "Seamless sun-kissed balayage ribbons, multi-tonal foils & ammonia-free tints",
      image: "/images/service-balayage.jpg",
      video: "/videos/service-balayage.mp4",
      highlight: true,
      serviceCount: 6,
      services: [
        { name: "Balayage", price: "₹6,500**", desc: "Hand-painted seamless dimension" },
        { name: "Highlights (Full Head)", price: "₹7,000**", desc: "Multi-tonal foil placement" },
        { name: "Highlights (Half Head)", price: "₹4,000**", desc: "Crown & perimeter radiance" },
        { name: "Highlights (T Section)", price: "₹3,000**", desc: "Parting & hairline touch-up" },
        { name: "Global Color", price: "₹5,500**", desc: "All-over rich glossy tone" },
        { name: "Touch Up", price: "₹1,200", desc: "Root regrowth coverage" }
      ]
    },
    {
      id: "club-nashi-treatments",
      title: "Nashi Spa & Restorative Treatments",
      department: "Treatments & Spa",
      startingPrice: "Starts ₹800",
      priceRange: "₹800 – ₹7,000**",
      tagline: "Italian Nashi Argan organic rituals, molecular keratin silk & moisture therapy",
      image: "/images/service-treatment.jpg",
      video: "/videos/service-treatment.mp4",
      highlight: true,
      serviceCount: 7,
      services: [
        { name: "Nashi Filler Therapy", price: "₹2,600**", desc: "Deep collagen & elastin rejuvenation" },
        { name: "Keratin Treatment", price: "₹7,000**", desc: "Frizz elimination & glass hair silkiness" },
        { name: "Smoothening / Straightening", price: "₹6,000**", desc: "Sleek manageable realignment" },
        { name: "Nashi Hair Spa", price: "₹1,200**", desc: "Scalp stimulation & nutritive mask" },
        { name: "Bond Strengthening", price: "₹3,000**", desc: "Disulfide bond repair for colored hair" },
        { name: "Head Massage", price: "₹800", desc: "Circulation-boosting tension release" },
        { name: "Dandruff Treatment", price: "₹2,000", desc: "Clarifying scalp micro-exfoliation" }
      ]
    },
    {
      id: "club-skin-facials",
      title: "Advanced Skin & Clinical Facials",
      department: "Skin & Facials",
      startingPrice: "Starts ₹3,000",
      priceRange: "₹3,000 – ₹4,000",
      tagline: "Clinical hydra-dermabrasion, Korean glass skin & O3 clarifying protocols",
      image: "/images/service-facial.jpg",
      video: "/videos/service-facial.mp4",
      highlight: true,
      serviceCount: 4,
      services: [
        { name: "Hydra Facial", price: "₹4,000", desc: "4-step vortex deep pore infusion & suction" },
        { name: "Korean Glow Facial", price: "₹4,000", desc: "Intense moisture ampoule & glass skin effect" },
        { name: "Kanpeki Facial", price: "₹3,000", desc: "Japanese botanical collagen firming" },
        { name: "O3 Facial", price: "₹3,000", desc: "Oxygen purifying & anti-pigmentation" }
      ]
    },
    {
      id: "club-massages-wellness",
      title: "Therapeutic Massages & Reflexology",
      department: "Massage & Wellness",
      startingPrice: "Starts ₹600",
      priceRange: "₹600 – ₹1,000",
      tagline: "Targeted tension relief with warm botanical oils and pressure-point reflexology",
      image: "/images/service-massage.jpg",
      video: "/videos/service-massage.mp4",
      highlight: false,
      serviceCount: 4,
      services: [
        { name: "Back Massage", price: "₹600", desc: "Spinal & shoulder knot decompression" },
        { name: "Foot Massage", price: "₹700", desc: "Lower calf soothing with warm oils" },
        { name: "Foot Reflexology (30 mins)", price: "₹1,000", desc: "Acupressure meridian rejuvenation" },
        { name: "Head Massage", price: "₹800", desc: "Relaxing cranial scalp therapy" }
      ]
    },
    {
      id: "club-pedilogix-nails",
      title: "Pedilogix & Bombini Nail Rituals",
      department: "Manicure & Pedicure",
      startingPrice: "Starts ₹650",
      priceRange: "₹650 – ₹1,450",
      tagline: "Hammered copper basin soaks, dead-skin buffing & nourishing nail elixirs",
      image: "/images/service-pedicure.jpg",
      video: "/videos/service-pedicure.mp4",
      highlight: false,
      serviceCount: 6,
      services: [
        { name: "Nourishing Pedilogix Pedicure", price: "₹750", desc: "Foot soak, cuticle trim, exfoliation & balm" },
        { name: "Nourishing Pedilogix Manicure", price: "₹650", desc: "Hand soak, shape, buff & moisture massage" },
        { name: "Detan Pedicure", price: "₹1,100", desc: "Enzymatic tan removal & brightening mask" },
        { name: "Detan Manicure", price: "₹1,000", desc: "Sun spot evening for arms & hands" },
        { name: "Bombini Pedicure", price: "₹1,450", desc: "Aromatherapy fizz soak & warm paraffin" },
        { name: "Bombini Manicure", price: "₹1,350", desc: "Velvet hand rejuvenation ritual" }
      ]
    },
    {
      id: "club-male-grooming",
      title: "Male Grooming Concept",
      department: "Male Grooming Concept",
      startingPrice: "Starts ₹200",
      priceRange: "₹200 – ₹3,500",
      tagline: "Executive barbershop styling, sharp beard contouring & hair smoothing",
      image: "/images/service-mens.jpg",
      video: "/videos/service-mens.mp4",
      highlight: true,
      serviceCount: 10,
      services: [
        { name: "Men's Haircut", price: "₹700", desc: "Consultation, wash & precision scissor work" },
        { name: "Beard Trim & Shape Up", price: "₹450", desc: "Clipper contouring & razor line finishing" },
        { name: "Shaving", price: "₹300", desc: "Hot towel lather & smooth straight razor shave" },
        { name: "Beard Color", price: "₹700", desc: "Natural blending ammonia-free dye" },
        { name: "Moustache Color", price: "₹200", desc: "Precision facial hair coverage" },
        { name: "Maintenance Color", price: "₹1,200 / 1,500", desc: "Quick grey blending treatment" },
        { name: "Cap Highlights", price: "₹1,600", desc: "Sunlight tip contrast" },
        { name: "Highlights (Full Head)", price: "₹2,600", desc: "Defined masculine dimension" },
        { name: "Keratin Treatment (Men)", price: "₹3,500", desc: "Texture smoothing & frizz control" },
        { name: "Smoothening (Men)", price: "₹2,500", desc: "Manageable relaxed hair texture" }
      ]
    },
    {
      id: "club-rica-waxing",
      title: "Italian RICA & Peel-Off Waxing",
      department: "Waxing & Threading",
      startingPrice: "Starts ₹50",
      priceRange: "₹50 – ₹4,500",
      tagline: "Gentle Italian liposoluble formula, stripless hot peel-off & sterile threading",
      image: "/images/service-waxing.jpg",
      video: "/videos/service-waxing.mp4",
      highlight: false,
      serviceCount: 33,
      services: [
        { name: "Full Body RICA Wax", price: "₹4,500", desc: "Complete head-to-toe silky finish" },
        { name: "Brazilian Wax (RICA)", price: "₹1,500", desc: "Gentle intimate hygiene waxing" },
        { name: "Full Arms RICA", price: "₹700", desc: "Soothing aloe vera infused wax" },
        { name: "Full Legs RICA", price: "₹800", desc: "Non-sticky titanium dioxide wax" },
        { name: "Full Face Stripless Peel-Off", price: "₹1,200", desc: "Painless elasticity hot wax" },
        { name: "Brazilian Stripless Peel-Off", price: "₹2,000", desc: "Ultra-delicate sensitive area care" },
        { name: "Full Face Threading", price: "₹200", desc: "Sterile antibacterial thread definition" },
        { name: "Eyebrows Threading", price: "₹50", desc: "Architectural brow framing" }
      ]
    }
  ],

  // 5. OFFICIAL COMPLETE STUDIO RATE CARD
  // 100% accurate data matching the official Brown by Bhumika Rate Card image
  rateCard: [
    {
      id: "haircuts-grooming",
      category: "Haircut & Styling",
      shortDesc: "Wash, cuts, blowdry and Creative Director styling for ladies, men and children.",
      subcategories: [
        {
          name: "Ladies' Grooming",
          items: [
            { name: "Ladies Haircut", price: "₹1,000" },
            { name: "Blowdry", price: "₹600 onwards" },
            { name: "Wash & Blast Dry", price: "₹400" },
            { name: "Men's Haircut", price: "₹700" },
            { name: "Child Haircut (Female)", price: "₹500" },
            { name: "Child Haircut (Male)", price: "₹400" }
          ]
        },
        {
          name: "Creative Director (Bhumika)",
          items: [
            { name: "Female Haircut", price: "₹1,500", highlight: true },
            { name: "Male Haircut", price: "₹1,000" },
            { name: "Child Haircut (Female)", price: "₹600" },
            { name: "Child Haircut (Male)", price: "₹500" }
          ]
        }
      ]
    },
    {
      id: "color-classics",
      category: "Color Classics",
      shortDesc: "Ammonia-free tints, global enrichment, highlights and hand-painted balayage.",
      subcategories: [
        {
          name: "Hair Color & Balayage",
          items: [
            { name: "Touch Up", price: "₹1,200" },
            { name: "Highlights (Full Head)", price: "₹7,000**" },
            { name: "Highlights (Half Head)", price: "₹4,000**" },
            { name: "Highlights (T Section)", price: "₹3,000**" },
            { name: "Balayage", price: "₹6,500**", highlight: true },
            { name: "Global Color", price: "₹5,500**" }
          ]
        }
      ]
    },
    {
      id: "hair-treatments",
      category: "Treatments & Spa",
      shortDesc: "Clinical hair restoration, molecular smoothing and Nashi nourishment.",
      subcategories: [
        {
          name: "Treatments",
          items: [
            { name: "Nashi Filler Therapy", price: "₹2,600**", highlight: true },
            { name: "Smoothening / Straightening", price: "₹6,000**" },
            { name: "Keratin Treatment", price: "₹7,000**" }
          ]
        },
        {
          name: "Hair Care & Strengthening",
          items: [
            { name: "Nashi Hair Spa", price: "₹1,200**" },
            { name: "Bond Strengthening", price: "₹3,000**" },
            { name: "Head Massage", price: "₹800" },
            { name: "Dandruff Treatment", price: "₹2,000" }
          ]
        }
      ]
    },
    {
      id: "skin-facials",
      category: "Skin & Facials",
      shortDesc: "Dermal hydration, glass-skin facials and therapeutic body polishing.",
      subcategories: [
        {
          name: "Skin & Facials",
          items: [
            { name: "O3 Facial", price: "₹3,000" },
            { name: "Kanpeki Facial", price: "₹3,000" },
            { name: "Korean Glow Facial", price: "₹4,000", highlight: true },
            { name: "Hydra Facial", price: "₹4,000", highlight: true }
          ]
        },
        {
          name: "Body Polishing & Massage",
          items: [
            { name: "Regular Body Polishing", price: "₹4,000" },
            { name: "Luxury Body Polishing", price: "₹6,000" },
            { name: "Back Massage", price: "₹600" },
            { name: "Foot Massage", price: "₹700" },
            { name: "Foot Reflexology", price: "₹1,000" }
          ]
        }
      ]
    },
    {
      id: "bleach-detan",
      category: "Bleach & De-Tan",
      shortDesc: "Skin tone evening and full body tan removal therapies.",
      subcategories: [
        {
          name: "Bleach & De-Tan Menu",
          items: [
            { name: "Face Bleach", price: "₹600" },
            { name: "Arms Bleach", price: "₹1,000" },
            { name: "Legs Bleach", price: "₹1,200" },
            { name: "Full Back / Front", price: "₹1,000" },
            { name: "Full Body Bleach", price: "₹4,000" },
            { name: "De-Tan Full Body", price: "₹5,000", highlight: true }
          ]
        }
      ]
    },
    {
      id: "waxing-threading",
      category: "Waxing & Threading",
      shortDesc: "Regular, Italian RICA Liposoluble wax and gentle strip-less peel off wax.",
      subcategories: [
        {
          name: "Threading & Regular Waxing",
          items: [
            { name: "Eyebrows Threading", price: "₹50" },
            { name: "Upper Lips Threading", price: "₹30" },
            { name: "Forehead Threading", price: "₹30" },
            { name: "Chin Threading", price: "₹30" },
            { name: "Full Face Threading", price: "₹200" },
            { name: "Upper Lips Waxing", price: "₹50" },
            { name: "Chin Waxing", price: "₹50" },
            { name: "Forehead Waxing", price: "₹70" }
          ]
        },
        {
          name: "RICA Liposoluble Wax",
          items: [
            { name: "Side Locks", price: "₹250" },
            { name: "Face", price: "₹700" },
            { name: "Half Arms", price: "₹700" },
            { name: "Full Arms", price: "₹700" },
            { name: "Under Arms", price: "₹200" },
            { name: "Half Legs", price: "₹800" },
            { name: "Full Legs", price: "₹800" },
            { name: "Midriff", price: "₹700" },
            { name: "Stomach", price: "₹700" },
            { name: "Back", price: "₹1,000" },
            { name: "Brazilian Wax", price: "₹1,500" },
            { name: "Full Body Wax", price: "₹4,500", highlight: true },
            { name: "Bikini Wax", price: "₹1,500" },
            { name: "Butt", price: "₹1,000" }
          ]
        },
        {
          name: "PEEL OFF (Strip-less Wax)",
          items: [
            { name: "Eyebrows", price: "₹250" },
            { name: "Upperlip / Lowerlip", price: "₹100" },
            { name: "Forehead", price: "₹300" },
            { name: "Sidelocks", price: "₹400" },
            { name: "Chin", price: "₹300" },
            { name: "Neck", price: "₹250" },
            { name: "Nose", price: "₹200" },
            { name: "Full Face", price: "₹1,200" },
            { name: "Brazilian", price: "₹2,000" },
            { name: "Bikini Line", price: "₹800" },
            { name: "Butt", price: "₹1,500" }
          ]
        }
      ]
    },
    {
      id: "manicure-pedicure",
      category: "Manicure & Pedicure",
      shortDesc: "Luxury nail, cuticle and foot reflexology wellness treatments.",
      subcategories: [
        {
          name: "Pedilogix & Bombini Nail Care",
          items: [
            { name: "Nourishing Pedilogix Manicure", price: "₹650" },
            { name: "Nourishing Pedilogix Pedicure", price: "₹750" },
            { name: "Detan Manicure", price: "₹1,000" },
            { name: "Detan Pedicure", price: "₹1,100" },
            { name: "Bombini Manicure", price: "₹1,350" },
            { name: "Bombini Pedicure", price: "₹1,450", highlight: true },
            { name: "Foot Reflexology (30 mins)", price: "₹1,000" }
          ]
        }
      ]
    },
    {
      id: "male-grooming",
      category: "Male Grooming Concept",
      shortDesc: "Dedicated executive barbering, beard architecture, hair smoothing and color.",
      subcategories: [
        {
          name: "Men's Barbering & Texture",
          items: [
            { name: "Men's Haircut", price: "₹700" },
            { name: "Creative Director Men's Cut", price: "₹1,000" },
            { name: "Shaving", price: "₹300" },
            { name: "Beard Trim & Shape Up", price: "₹450" },
            { name: "Beard Color", price: "₹700" },
            { name: "Moustache Color", price: "₹200" },
            { name: "Maintenance Color", price: "₹1,200 / ₹1,500" },
            { name: "Cap Highlights", price: "₹1,600" },
            { name: "Highlights (Half Head)", price: "₹1,600" },
            { name: "Highlights (Full Head)", price: "₹2,600" },
            { name: "Smoothening / Straightening", price: "₹2,500" },
            { name: "Keratin Treatment", price: "₹3,500" }
          ]
        }
      ]
    }
  ],

  // 6. POPULAR BOOKING SERVICE LIST (For quick selection in Booking Modal)
  bookingServices: [
    "Female Haircut (Creative Director Bhumika) - ₹1,500",
    "Ladies Haircut - ₹1,000",
    "Men's Haircut - ₹700",
    "Creative Director Men's Haircut (Bhumika) - ₹1,000",
    "Balayage Hair Color - ₹6,500**",
    "Highlights (Full Head) - ₹7,000**",
    "Global Hair Color - ₹5,500**",
    "Nashi Filler Therapy - ₹2,600**",
    "Keratin Treatment - ₹7,000**",
    "Nashi Hair Spa - ₹1,200**",
    "Hydra Facial - ₹4,000",
    "Korean Glow Facial - ₹4,000",
    "Kanpeki Facial - ₹3,000",
    "O3 Facial - ₹3,000",
    "Full Body RICA Waxing - ₹4,500",
    "De-Tan Full Body - ₹5,000",
    "Bombini Pedicure - ₹1,450",
    "Nourishing Pedilogix Pedicure - ₹750",
    "Foot Reflexology - ₹1,000",
    "Beard Trim & Shape Up - ₹450",
    "Bespoke Bridal / Event Consultation"
  ],

  bookingServicesByGender: {
    female: [
      "Female Haircut (Creative Director Bhumika) - ₹1,500",
      "Ladies Haircut - ₹1,000",
      "Blowdry - ₹600 onwards",
      "Wash & Blast Dry - ₹400",
      "Child Haircut (Female) - ₹500",
      "Child Haircut Female (Creative Director) - ₹600",
      "Balayage Hair Color - ₹6,500**",
      "Highlights (Full Head) - ₹7,000**",
      "Highlights (Half Head) - ₹4,000**",
      "Highlights (T Section) - ₹3,000**",
      "Global Hair Color - ₹5,500**",
      "Touch Up Hair Color - ₹1,200",
      "Nashi Filler Therapy - ₹2,600**",
      "Smoothening / Straightening - ₹6,000**",
      "Keratin Treatment - ₹7,000**",
      "Nashi Hair Spa - ₹1,200**",
      "Bond Strengthening - ₹3,000**",
      "Dandruff Treatment - ₹2,000",
      "Hydra Facial - ₹4,000",
      "Korean Glow Facial - ₹4,000",
      "Kanpeki Facial - ₹3,000",
      "O3 Facial - ₹3,000",
      "Luxury Body Polishing - ₹6,000",
      "Regular Body Polishing - ₹4,000",
      "De-Tan Full Body - ₹5,000",
      "Full Body RICA Waxing - ₹4,500",
      "Brazilian Wax (RICA) - ₹1,500",
      "Full Face Stripless Peel-Off - ₹1,200",
      "Bombini Pedicure - ₹1,450",
      "Bombini Manicure - ₹1,350",
      "Nourishing Pedilogix Pedicure - ₹750",
      "Foot Reflexology (30 mins) - ₹1,000",
      "Head Massage - ₹800",
      "Bespoke Bridal / Event Consultation"
    ],
    male: [
      "Men's Haircut - ₹700",
      "Creative Director Men's Haircut (Bhumika) - ₹1,000",
      "Child Haircut (Male) - ₹400",
      "Child Haircut Male (Creative Director) - ₹500",
      "Beard Trim & Shape Up - ₹450",
      "Shaving - ₹300",
      "Beard Color - ₹700",
      "Moustache Color - ₹200",
      "Maintenance Color (Grey Blending) - ₹1,200 / ₹1,500",
      "Cap Highlights - ₹1,600",
      "Highlights (Half Head) - ₹1,600",
      "Highlights (Full Head) - ₹2,600",
      "Smoothening / Straightening (Men) - ₹2,500",
      "Keratin Treatment (Men) - ₹3,500",
      "Nashi Hair Spa - ₹1,200**",
      "Dandruff Treatment - ₹2,000",
      "Head Massage - ₹800",
      "Hydra Facial - ₹4,000",
      "Korean Glow Facial - ₹4,000",
      "O3 Facial - ₹3,000",
      "Detan Manicure - ₹1,000",
      "Detan Pedicure - ₹1,100",
      "Foot Reflexology (30 mins) - ₹1,000"
    ]
  },

  // 7. SIGNATURE EXPERIENCES
  signatureExperiences: [
    {
      id: "hair-transformation-exp",
      title: "The Hair Transformation",
      badge: "Balayage & Haircraft",
      shortDesc: "Bespoke French Balayage, Creative Director haircut, and restorative Nashi bond therapy.",
      features: [
        "Creative Director Face Consultation",
        "French Balayage (₹6,500**)",
        "Female Haircut by Bhumika (₹1,500)",
        "Nashi Hair Spa Infusion (₹1,200**)"
      ],
      priceGuide: "Balayage ₹6,500** • Cut ₹1,500",
      image: "/images/experiences/hair-transformation-poster.jpg",
      video: "/videos/experiences/hair-transformation.mp4"
    },
    {
      id: "skin-glow-exp",
      title: "Hydra & Korean Glass Glow",
      badge: "Clinical Dermal Facial",
      shortDesc: "Intense dermal hydration and multi-step brightening ritual for luminous, glass-skin radiance.",
      features: [
        "Deep Pore Aqua Cleanse",
        "Hydra Facial Infusion (₹4,000)",
        "Korean Glow Radiance Treatment (₹4,000)",
        "Lymphatic Face & Neck Massage"
      ],
      priceGuide: "Facials from ₹3,000 – ₹4,000",
      image: "/images/experiences/korean-glass-glow-poster.jpg",
      video: "/videos/experiences/korean-glass-glow.mp4"
    },
    {
      id: "bridal-edit-exp",
      title: "The Bridal Edit",
      badge: "Haute Indian Couture",
      shortDesc: "Complete Indian bridal makeup, hair architecture, luxury saree/dupatta draping, and jewellery coordination.",
      features: [
        "Pre-Bridal Palette Consultation",
        "High-Definition Long-Wear Base",
        "Regal Hair Architecture & Bun Setting",
        "Bespoke Saree & Dupatta Draping"
      ],
      priceGuide: "By Consultation Only",
      image: "/images/experiences/bridal-edit-poster.jpg",
      video: "/videos/experiences/bridal-edit.mp4"
    },
    {
      id: "male-executive-exp",
      title: "Executive Men's Grooming",
      badge: "Barbering & Texture",
      shortDesc: "Precision scissor-over-comb haircut, straight-razor beard sculpt, and scalp treatment.",
      features: [
        "Men's Haircut (₹700)",
        "Beard Trim & Razor Shape Up (₹450)",
        "Revitalizing Head Massage (₹800)",
        "Executive Styling Finish"
      ],
      priceGuide: "Haircut ₹700 • Beard ₹450",
      image: "/images/experiences/mens-grooming-poster.jpg",
      video: "/videos/experiences/mens-grooming.mp4"
    }
  ],

  // 8. SALON PACKAGES & PROMOTIONS (Curated directly from the official Rate Card)
  offers: [
    {
      id: "balayage-revitalize",
      title: "French Balayage & Nashi Hair Spa",
      badge: "Signature Color Edit",
      description: "Hand-painted dimensional caramel balayage paired with restorative Nashi Hair Spa and signature blowout.",
      promotionalPrice: "₹6,500** + ₹1,200**",
      originalPrice: null,
      validity: "Popular Salon Request",
      terms: "Pricing depends on hair length and density.",
      cta: "Book Balayage Package"
    },
    {
      id: "hydra-glow-package",
      title: "Hydra Facial & Bombini Pedicure",
      badge: "Total Radiance Duo",
      description: "Clinical dermal Hydra Facial combined with our luxury Bombini exfoliating pedicure ritual.",
      promotionalPrice: "₹4,000 + ₹1,450",
      originalPrice: null,
      validity: "Head-to-Toe Wellness",
      terms: "Approx. 2 hours experience.",
      cta: "Book Radiance Duo"
    },
    {
      id: "mens-executive-combo",
      title: "Men's Executive Barbering Combo",
      badge: "Male Grooming Concept",
      description: "Creative Director Men's Haircut, straight-razor beard sculpt, and 20-minute tension-relief head massage.",
      promotionalPrice: "₹1,000 + ₹450 + ₹800",
      originalPrice: null,
      validity: "Deccan Studio Special",
      terms: "Full service barbering.",
      cta: "Book Men's Combo"
    }
  ],

  // 9. INSTAGRAM PORTFOLIO CONNECTOR
  portfolio: [
    {
      id: "ig-1",
      title: "Atelier Showcase I",
      category: "Instagram",
      caption: "Captured live from @brownbybhumika on Instagram.",
      instagramUrl: "https://www.instagram.com/p/DgHOCTVstnp/"
    },
    {
      id: "ig-2",
      title: "Atelier Showcase II",
      category: "Instagram",
      caption: "Captured live from @brownbybhumika on Instagram.",
      instagramUrl: "https://www.instagram.com/p/DgeGs95O-Ks/"
    },
    {
      id: "ig-3",
      title: "Atelier Showcase III",
      category: "Instagram",
      caption: "Captured live from @brownbybhumika on Instagram.",
      instagramUrl: "https://www.instagram.com/p/DgRyUT2DCQa/?img_index=1"
    },
    {
      id: "ig-4",
      title: "Atelier Showcase IV",
      category: "Instagram",
      caption: "Captured live from @brownbybhumika on Instagram.",
      instagramUrl: "https://www.instagram.com/p/Df_lxGvsIKH/"
    },
    {
      id: "ig-5",
      title: "Atelier Showcase V",
      category: "Instagram",
      caption: "Captured live from @brownbybhumika on Instagram.",
      instagramUrl: "https://www.instagram.com/p/DgkD5Nou9WW/"
    }
  ],

  // 9. VERIFIED CUSTOMER TESTIMONIALS
  testimonials: {
    googleRating: "5.0",
    googleReviewCount: "19",
    googlePlaceUrl: "https://maps.google.com/?cid=15154830286146523998",
    reviews: [
      {
        id: "google-rev-1",
        author: "Shivani Bhanage",
        authorPhoto: "https://lh3.googleusercontent.com/a-/ALV-UjXeScoVYD-sUUFer8jOd9JJlcojyQtKX4WyO0Q5y-iFg5JnEsPE=s128-c0x00000000-cc-rp-mo",
        rating: 5,
        date: "in the last week",
        source: "Google Business Profile",
        service: "Verified Google Review",
        quote: "Had such a lovely self-care experience! Everything was absolutely perfect, from the ambience to the service. The staff was warm, attentive and made the entire experience so relaxing and rejuvenating.Truly worth it! Would definitely recommend. ✨"
      },
      {
        id: "google-rev-2",
        author: "vishal pawar",
        authorPhoto: "https://lh3.googleusercontent.com/a-/ALV-UjX1TPlqbaIJXO43qMqZBDcI2mOt3gBtdIYMJbSh97BqAo8t_Vh2=s128-c0x00000000-cc-rp-mo",
        rating: 5,
        date: "2 weeks ago",
        source: "Google Business Profile",
        service: "Verified Google Review",
        quote: "Visited Brown by Bhumika recently and had a really good experience. Loved the ambience and the overall vibe of the place. The service was great, and everything was handled very professionally. Definitely visiting again!"
      },
      {
        id: "google-rev-3",
        author: "renuka pawar",
        authorPhoto: "https://lh3.googleusercontent.com/a-/ALV-UjUCMkqgblpG0RVkIWurMci6wh-pDF81JfFf4XlvOXCdOHDjQL8=s128-c0x00000000-cc-rp-mo",
        rating: 5,
        date: "2 weeks ago",
        source: "Google Business Profile",
        service: "Verified Google Review",
        quote: "Had an amazing experience at Brown by Bhumika..🤎🤎 Loved the ambience, excellent service, and friendly staff. Very professional and welcoming. Highly satisfied with the overall experience. Definitely recommend visiting!"
      },
      {
        id: "google-rev-4",
        author: "Balu Kanichhe",
        authorPhoto: "https://lh3.googleusercontent.com/a-/ALV-UjVlB-D59z5tGbb-x5wSWs8KSAsm_ItRMMK9XSt_t_IY5-bMpa1b=s128-c0x00000000-cc-rp-mo-ba2",
        rating: 5,
        date: "a month ago",
        source: "Google Business Profile",
        service: "Verified Google Review",
        quote: "Had a really great experience at this salon! The haircut was done perfectly, with great attention to detail and a professional approach. The staff was friendly, welcoming, and made sure I was comfortable throughout. The salon interior is equally impressive — beautifully designed, clean, modern, and has a very relaxing vibe. Definitely worth visiting. Highly recommended! ✨"
      },
      {
        id: "google-rev-5",
        author: "Harsh Shah",
        authorPhoto: "https://lh3.googleusercontent.com/a/ACg8ocLeFVNohZcv-eLBrZLE4XzeD9LmVMek3VHvU07OK2PXPCSKgJo=s128-c0x00000000-cc-rp-mo-ba5",
        rating: 5,
        date: "a month ago",
        source: "Google Business Profile",
        service: "Verified Google Review",
        quote: "An absolutely wonderful experience at Brown By Bhumika – Luxury Beauty Experience! ✨ From the beautiful ambience to the warm hospitality and exceptional services, everything is truly outstanding. Bhumika’s professionalism, creativity, attention to detail and passion for her work make the entire experience special. Wishing Bhumika and her entire team continued success. A must-visit destination for anyone looking for a truly luxurious beauty experience! ❤️"
      }
    ]
  }
};
