/**
 * BROWN BY BHUMIKA - HIGH-FIDELITY INITIAL SEED DATA
 * Studio: Goodluck Chowk, FC Road, Pune
 */

export const INITIAL_STAFF = [
  {
    id: "staff-1",
    email: "bhumika@brownbybhumika.com",
    fullName: "Bhumika",
    role: "admin",
    roleTitle: "Creative Director & Founder",
    phone: "+91 98230 45678",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    commissionRate: 15.0,
    isActive: true
  },
  {
    id: "staff-2",
    email: "marco@brownbybhumika.com",
    fullName: "Marco",
    role: "staff",
    roleTitle: "Master Barber & Men's Stylist",
    phone: "+91 98230 45679",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    commissionRate: 10.0,
    isActive: true
  },
  {
    id: "staff-3",
    email: "priya@brownbybhumika.com",
    fullName: "Priya Sharma",
    role: "staff",
    roleTitle: "Senior Colorist & Balayage Expert",
    phone: "+91 98230 45680",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    commissionRate: 12.0,
    isActive: true
  },
  {
    id: "staff-4",
    email: "ananya@brownbybhumika.com",
    fullName: "Ananya Deshmukh",
    role: "staff",
    roleTitle: "Skin Aesthetician & Makeup Artist",
    phone: "+91 98230 45681",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    commissionRate: 10.0,
    isActive: true
  }
];

export const INITIAL_SERVICES = [
  // Hair Architecture
  {
    id: "srv-1",
    name: "Female Couture Haircut & Blow-dry (Bhumika)",
    category: "Hair Architecture",
    subcategory: "Styling",
    durationMins: 60,
    price: 1500,
    gstRate: 18,
    isPopular: true,
    description: "Detailed consultation, bespoke cut, luxury wash & thermal finish."
  },
  {
    id: "srv-2",
    name: "Senior Stylist Creative Haircut",
    category: "Hair Architecture",
    subcategory: "Styling",
    durationMins: 45,
    price: 1000,
    gstRate: 18,
    isPopular: true,
    description: "Silhouette haircut, hot towel wash and styling."
  },
  {
    id: "srv-3",
    name: "Men's Precision Fade & Beard Architecture",
    category: "Men Grooming",
    subcategory: "Barber Lounge",
    durationMins: 45,
    price: 900,
    gstRate: 18,
    isPopular: true,
    description: "Skin taper or drop fade with straight-razor sculpt & beard oil."
  },
  {
    id: "srv-4",
    name: "Signature Bouncy Hollywood Blowout",
    category: "Hair Architecture",
    subcategory: "Blow-dry",
    durationMins: 45,
    price: 800,
    gstRate: 18,
    isPopular: false,
    description: "Ceramic roller set, volumizing mist & high-gloss diamond finish."
  },
  // Color Laboratory
  {
    id: "srv-5",
    name: "French Balayage & Melted Ombré",
    category: "Color Laboratory",
    subcategory: "Balayage",
    durationMins: 210,
    price: 7500,
    gstRate: 18,
    isPopular: true,
    description: "Hand-painted sun-kissed lighting, gloss toner glaze & K18 treatment."
  },
  {
    id: "srv-6",
    name: "Global Color & Illumina Enriched Gloss",
    category: "Color Laboratory",
    subcategory: "Full Color",
    durationMins: 120,
    price: 4500,
    gstRate: 18,
    isPopular: true,
    description: "Ammonia-free radiant root-to-tip color with deep shine infusion."
  },
  {
    id: "srv-7",
    name: "Face-Framing Money Piece & Glaze",
    category: "Color Laboratory",
    subcategory: "Accent Highlights",
    durationMins: 90,
    price: 3500,
    gstRate: 18,
    isPopular: false,
    description: "Brightening accent contouring around facial perimeter."
  },
  // Hair Healing
  {
    id: "srv-8",
    name: "K18 Molecular Peptide Repair Treatment",
    category: "Hair Healing",
    subcategory: "Bond Repair",
    durationMins: 40,
    price: 3200,
    gstRate: 18,
    isPopular: true,
    description: "Patented molecular peptide restores keratin chains in bleach-damaged hair."
  },
  {
    id: "srv-9",
    name: "Keratin Botox High-Gloss Straightening",
    category: "Hair Healing",
    subcategory: "Smoothing",
    durationMins: 180,
    price: 6500,
    gstRate: 18,
    isPopular: true,
    description: "Frizz-free silk finish lasting up to 5 months with zero formaldehyde."
  },
  // Skin & Hydra Aesthetics
  {
    id: "srv-10",
    name: "Korean Glass Skin Hydra Facial",
    category: "Skin & Aesthetics",
    subcategory: "Hydra Medical",
    durationMins: 75,
    price: 4200,
    gstRate: 18,
    isPopular: true,
    description: "9-step vortex vacuum infusion, hyaluronic acid flood & LED therapy."
  },
  {
    id: "srv-11",
    name: "24K Gold Luxury Radiance Facial",
    category: "Skin & Aesthetics",
    subcategory: "Luxury Glow",
    durationMins: 90,
    price: 5500,
    gstRate: 18,
    isPopular: true,
    description: "Pure gold foil sheets, enzymatic peeling, and deep lymphatic massage."
  },
  // Nail Couture
  {
    id: "srv-12",
    name: "Gel Nail Extensions with Chrome Art",
    category: "Nail Couture",
    subcategory: "Extensions",
    durationMins: 90,
    price: 2800,
    gstRate: 18,
    isPopular: false,
    description: "Sculpted gel tips, Russian cuticle prep, chrome metallic glaze."
  },
  // Bridal
  {
    id: "srv-13",
    name: "Royal Rajwada Bespoke Bridal HD Airbrush",
    category: "Bespoke Bridal",
    subcategory: "Bridal",
    durationMins: 210,
    price: 25000,
    gstRate: 18,
    isPopular: true,
    description: "Dior Backstage airbrush, jewelry setting, dupatta draping, master lash."
  }
];

export const INITIAL_CLIENTS = [
  {
    id: "cli-1",
    fullName: "Rhea Kulkarni",
    phone: "9823112233",
    email: "rhea.k@gmail.com",
    gender: "female",
    notes: "Sensitive scalp, prefers Olaplex No. 1 with bleach. Loves warm caramel tones.",
    totalVisits: 8,
    totalSpend: 42500,
    lastVisitAt: "2026-11-02T14:30:00Z",
    tags: ["VIP", "Balayage Lover", "FC Road Local"]
  },
  {
    id: "cli-2",
    fullName: "Aditi Rao",
    phone: "9890123456",
    email: "aditi.rao@outlook.com",
    gender: "female",
    notes: "Bridal client for December 2026. Needs pre-bridal hydra series.",
    totalVisits: 3,
    totalSpend: 18200,
    lastVisitAt: "2026-10-18T16:00:00Z",
    tags: ["Bridal Lead", "VIP", "Hydra Facial"]
  },
  {
    id: "cli-3",
    fullName: "Vikram Malhotra",
    phone: "9765432109",
    email: "vikram.m@techcorp.in",
    gender: "male",
    notes: "Executive haircut every 3 weeks. Master Barber Marco preferred.",
    totalVisits: 14,
    totalSpend: 15400,
    lastVisitAt: "2026-11-10T11:00:00Z",
    tags: ["Men Grooming", "Frequent Guest"]
  },
  {
    id: "cli-4",
    fullName: "Simran Chawla",
    phone: "9822334455",
    email: "simran.chawla@gmail.com",
    gender: "female",
    notes: "Visited 50 days ago for global color. Due for gloss refresh.",
    totalVisits: 2,
    totalSpend: 9500,
    lastVisitAt: "2026-09-24T15:00:00Z",
    tags: ["Inactive > 45d", "Color Laboratory"]
  },
  {
    id: "cli-5",
    fullName: "Neha Deshmukh",
    phone: "9922114433",
    email: "neha.desh@gmail.com",
    gender: "female",
    notes: "Loves Korean Hydra Glow treatments and K18 molecular repair.",
    totalVisits: 6,
    totalSpend: 28900,
    lastVisitAt: "2026-10-28T12:00:00Z",
    tags: ["VIP", "Hydra Facial", "High Spender"]
  }
];

export const INITIAL_APPOINTMENTS = [
  {
    id: "apt-1",
    appointmentNumber: "BHM-2611-101",
    clientId: "cli-1",
    clientName: "Rhea Kulkarni",
    clientPhone: "9823112233",
    staffId: "staff-3",
    staffName: "Priya Sharma",
    date: new Date().toISOString().split('T')[0], // Today
    startTime: "11:00",
    endTime: "14:30",
    durationMins: 210,
    serviceIds: ["srv-5"],
    serviceNames: ["French Balayage & Melted Ombré"],
    totalEstimatedAmount: 7500,
    status: "in_chair",
    source: "phone",
    notes: "Caramel beige tones, extra Olaplex protection."
  },
  {
    id: "apt-2",
    appointmentNumber: "BHM-2611-102",
    clientId: "cli-3",
    clientName: "Vikram Malhotra",
    clientPhone: "9765432109",
    staffId: "staff-2",
    staffName: "Marco",
    date: new Date().toISOString().split('T')[0], // Today
    startTime: "15:00",
    endTime: "15:45",
    durationMins: 45,
    serviceIds: ["srv-3"],
    serviceNames: ["Men's Precision Fade & Beard Architecture"],
    totalEstimatedAmount: 900,
    status: "confirmed",
    source: "website",
    notes: "Low fade, sharp beard lines with ozone steam."
  },
  {
    id: "apt-3",
    appointmentNumber: "BHM-2611-103",
    clientId: "cli-5",
    clientName: "Neha Deshmukh",
    clientPhone: "9922114433",
    staffId: "staff-4",
    staffName: "Ananya Deshmukh",
    date: new Date().toISOString().split('T')[0], // Today
    startTime: "16:30",
    endTime: "17:45",
    durationMins: 75,
    serviceIds: ["srv-10"],
    serviceNames: ["Korean Glass Skin Hydra Facial"],
    totalEstimatedAmount: 4200,
    status: "confirmed",
    source: "walk_in",
    notes: "Extra hydration infusion."
  },
  {
    id: "apt-4",
    appointmentNumber: "BHM-2611-104",
    clientId: "cli-2",
    clientName: "Aditi Rao",
    clientPhone: "9890123456",
    staffId: "staff-1",
    staffName: "Bhumika",
    date: new Date().toISOString().split('T')[0], // Today
    startTime: "10:00",
    endTime: "11:00",
    durationMins: 60,
    serviceIds: ["srv-1"],
    serviceNames: ["Female Couture Haircut & Blow-dry (Bhumika)"],
    totalEstimatedAmount: 1500,
    status: "completed",
    source: "vip",
    notes: "Pre-bridal consultation and fringe framing."
  }
];

export const INITIAL_INVOICES = [
  {
    id: "inv-101",
    invoiceNumber: "INV-2026-1041",
    appointmentId: "apt-4",
    clientId: "cli-2",
    clientName: "Aditi Rao",
    clientPhone: "9890123456",
    staffId: "staff-1",
    staffName: "Bhumika",
    items: [
      {
        id: "item-1",
        type: "service",
        name: "Female Couture Haircut & Blow-dry (Bhumika)",
        quantity: 1,
        unitPrice: 1500,
        totalPrice: 1500
      },
      {
        id: "item-2",
        type: "retail_product",
        name: "Moroccanoil Treatment Original (100ml)",
        quantity: 1,
        unitPrice: 3800,
        totalPrice: 3800
      }
    ],
    subtotal: 5300,
    discountAmount: 300,
    discountCode: "WELCOMEVIP",
    taxAmount: 900, // 18% GST on net
    totalAmount: 5900,
    paymentMethod: "upi",
    splitDetails: null,
    status: "paid",
    whatsappReceiptSent: true,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

export const INITIAL_INVENTORY = [
  // Backbar Salon Consumables
  {
    id: "inv-p1",
    name: "Olaplex No. 1 Bond Multiplier (525ml)",
    sku: "OLX-NO1-525",
    category: "Treatments & Keratin",
    type: "backbar_salon_use",
    unitOfMeasure: "ml",
    currentStock: 340,
    minThreshold: 100,
    costPerUnit: 14.5,
    retailPrice: 0,
    supplierName: "Esskay Beauty Hub Pune",
    supplierPhone: "+91 98220 99881",
    lastRestockedAt: "2026-10-15"
  },
  {
    id: "inv-p2",
    name: "L'Oréal Inoa Ammonia-Free Color 5.1 (60ml)",
    sku: "LOR-INOA-51",
    category: "Color & Bleach",
    type: "backbar_salon_use",
    unitOfMeasure: "tubes",
    currentStock: 3,
    minThreshold: 6, // Low Stock trigger
    costPerUnit: 420,
    retailPrice: 0,
    supplierName: "L'Oréal Pro Direct West",
    supplierPhone: "+91 98221 44556",
    lastRestockedAt: "2026-10-20"
  },
  {
    id: "inv-p3",
    name: "Wella Blondor Multi Blonde Powder (800g)",
    sku: "WEL-BLON-800",
    category: "Color & Bleach",
    type: "backbar_salon_use",
    unitOfMeasure: "grams",
    currentStock: 2400,
    minThreshold: 800,
    costPerUnit: 3.2,
    retailPrice: 0,
    supplierName: "Wella Professionals Agency",
    supplierPhone: "+91 98222 77889",
    lastRestockedAt: "2026-11-01"
  },
  {
    id: "inv-p4",
    name: "K18 Leave-In Molecular Mask Pro (150ml)",
    sku: "K18-PRO-150",
    category: "Treatments & Keratin",
    type: "backbar_salon_use",
    unitOfMeasure: "ml",
    currentStock: 45,
    minThreshold: 50, // Low Stock trigger
    costPerUnit: 48.0,
    retailPrice: 0,
    supplierName: "Esskay Beauty Hub Pune",
    supplierPhone: "+91 98220 99881",
    lastRestockedAt: "2026-10-12"
  },
  {
    id: "inv-p5",
    name: "Hydra Facial Medical Hyaluronic Infusion Serum (500ml)",
    sku: "HYD-HA-500",
    category: "Skin & Aesthetics",
    type: "backbar_salon_use",
    unitOfMeasure: "ml",
    currentStock: 180,
    minThreshold: 100,
    costPerUnit: 12.0,
    retailPrice: 0,
    supplierName: "DermaQuip Aesthetics Mumbai",
    supplierPhone: "+91 98900 11223",
    lastRestockedAt: "2026-10-05"
  },
  // Retail Shelf Products (Take-Home Sales)
  {
    id: "inv-r1",
    name: "Moroccanoil Treatment Original (100ml)",
    sku: "MOR-TRT-100",
    category: "Retail Products",
    type: "retail_shelf",
    unitOfMeasure: "bottles",
    currentStock: 8,
    minThreshold: 3,
    costPerUnit: 2400,
    retailPrice: 3800,
    supplierName: "Moroccanoil India Corp",
    supplierPhone: "+91 98110 33445",
    lastRestockedAt: "2026-11-05"
  },
  {
    id: "inv-r2",
    name: "Olaplex No. 3 Hair Perfector (100ml)",
    sku: "OLX-NO3-100",
    category: "Retail Products",
    type: "retail_shelf",
    unitOfMeasure: "bottles",
    currentStock: 2,
    minThreshold: 4, // Low Stock trigger
    costPerUnit: 1900,
    retailPrice: 2950,
    supplierName: "Esskay Beauty Hub Pune",
    supplierPhone: "+91 98220 99881",
    lastRestockedAt: "2026-10-25"
  },
  {
    id: "inv-r3",
    name: "Kérastase Elixir Ultime L'Huile Originale (100ml)",
    sku: "KER-ELX-100",
    category: "Retail Products",
    type: "retail_shelf",
    unitOfMeasure: "bottles",
    currentStock: 6,
    minThreshold: 2,
    costPerUnit: 2700,
    retailPrice: 4200,
    supplierName: "L'Oréal Luxury Division",
    supplierPhone: "+91 98221 44556",
    lastRestockedAt: "2026-11-02"
  }
];

export const INITIAL_INVENTORY_LOGS = [
  {
    id: "log-1",
    itemId: "inv-p1",
    itemName: "Olaplex No. 1 Bond Multiplier (525ml)",
    changeQuantity: -15,
    type: "consumption_service",
    referenceAppointmentNumber: "BHM-2611-101",
    notes: "Consumed during French Balayage service for Rhea Kulkarni",
    loggedBy: "Priya Sharma",
    createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString()
  },
  {
    id: "log-2",
    itemId: "inv-r1",
    itemName: "Moroccanoil Treatment Original (100ml)",
    changeQuantity: -1,
    type: "retail_sale",
    referenceInvoiceNumber: "INV-2026-1041",
    notes: "Retail purchase by Aditi Rao",
    loggedBy: "Bhumika",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

export const INITIAL_CAMPAIGNS = [
  {
    id: "cmp-1",
    campaignName: "Balayage Gloss Refresh & K18 Treat (Post 45 Days)",
    targetSegment: "Inactive > 45d",
    messageTemplate: "Hello {client_name}! ✨ It's been over 6 weeks since your last color transformation at Brown by Bhumika. Refresh your gloss glaze & get a complimentary K18 peptide bond treatment this week! Book via WhatsApp: https://brownbybhumika.com/book",
    totalAudience: 18,
    status: "ready",
    createdAt: "2026-11-12T10:00:00Z"
  },
  {
    id: "cmp-2",
    campaignName: "Exclusive Winter Bridal Glow Masterclass & Trial",
    targetSegment: "Bridal Lead",
    messageTemplate: "Dear {client_name}, your special day deserves couture perfection! 💍 Bhumika invites you for a personalized Bridal HD Airbrush consultation at our FC Road studio. Reply YES to reserve your VIP slot.",
    totalAudience: 12,
    status: "broadcasted",
    createdAt: "2026-11-05T14:00:00Z"
  }
];
