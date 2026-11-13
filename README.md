# Brown by Bhumika — Luxury Beauty Studio & Salon Atelier

> **Flagship Location:** Goodluck Chowk, FC Road, Deccan Gymkhana, Pune, Maharashtra 411004  
> **Creative Director:** Bhumika  
> **Production Live Deployment:** [https://bhumika-beauty-salon.aadityapatil350.workers.dev](https://bhumika-beauty-salon.aadityapatil350.workers.dev)

---

## Overview

A bespoke digital atelier experience crafted for **Brown by Bhumika**, Pune's premier unisex luxury salon and bridal beauty studio. Built with performance-first web architecture, cinematic scroll interactions, and integrated studio operations.

### Key Features

* **Cinematic Scroll-Driven Video Catalogue:** 10 flagship salon services seamlessly traversed via scroll, featuring frame-scrubbed atelier films, exact scene completions, hard stops, and alternating 3D floating glass tariff cards.
* **Hero Transformation Interactive Scrub:** Multi-touch and wheel-scrubbed model transformation sequence with real-time RAF smoothing.
* **Full 90-Service Studio Tariff:** Interactive categorization with verified studio rates, transparent service inclusions, and instant WhatsApp booking pre-fill.
* **Bridal Atelier & Academy Sections:** Comprehensive course curricula, bridal couture packages, and portfolio lookbook.
* **Studio Management Portal (`/dashboard`):** Complete back-office operating system featuring billing, cash registers, client profiles, inventory tracking, staff schedules, and Supabase database backend.

---

## Tech Stack

* **Framework:** React 18, Vite 6
* **Styling:** Tailwind CSS, Custom Luxury Design System (Warm Espresso, Champagne Gold, Ivory)
* **Animation & 3D:** GSAP 3 (ScrollTrigger), Three.js
* **Backend / Database:** Supabase (PostgreSQL, Auth, RLS)
* **Deployment & Edge Hosting:** Cloudflare Workers Static Assets (`wrangler.jsonc`)

---

## Getting Started

### Prerequisites

* Node.js 18+
* npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/aadityapatil350/bhumika-beauty-salon.git
cd bhumika-beauty-salon

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
```

### Local Development

```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production

```bash
npm run build
```

### Deploying to Cloudflare Workers

```bash
npm run deploy
```

---

## Repository Structure

```
├── public/                 # Static assets, fonts, video reels, and hero frames
│   ├── frames/             # Hero scrub 240-frame image sequence
│   └── videos/             # Master 10-second atelier film & service loops
├── src/
│   ├── components/         # Luxury client-facing atelier UI components
│   │   ├── ServicesCatalogue.jsx      # 3D scroll-driven video service deck
│   │   ├── HeroScrollTransformation.jsx
│   │   └── LuxuryPricingMenu.jsx
│   ├── config/             # Studio configuration & 90-service tariff data
│   ├── dashboard/          # Salon staff & manager dashboard portal
│   └── main.jsx
├── wrangler.jsonc          # Cloudflare deployment manifest
└── supabase_schema.sql     # Database schema and RLS policies
```

---

## License

Proprietary © Brown by Bhumika. All rights reserved.
