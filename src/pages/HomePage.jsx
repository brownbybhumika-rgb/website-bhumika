import React, { useState } from 'react';
import LuxuryNavbar from '../components/LuxuryNavbar';
import HeroScrollTransformation from '../components/HeroScrollTransformation';
import AboutSection from '../components/AboutSection';
import ServicesCatalogue from '../components/ServicesCatalogue';
import SignatureExperiences from '../components/SignatureExperiences';
import LuxuryPricingMenu from '../components/LuxuryPricingMenu';
import PromotionsSection from '../components/PromotionsSection';
import InstagramPortfolio from '../components/InstagramPortfolio';
import TestimonialsSection from '../components/TestimonialsSection';
import LocationContact from '../components/LocationContact';
import BookingModal from '../components/BookingModal';
import FooterSection from '../components/FooterSection';

export default function HomePage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState(null);
  const [preselectedCategory, setPreselectedCategory] = useState('Hair & Bridal');

  const handleOpenBooking = (serviceName = null, category = 'Hair & Bridal') => {
    setPreselectedService(serviceName);
    setPreselectedCategory(category);
    setBookingOpen(true);
  };

  const handleScrollToServices = () => {
    const servicesEl = document.getElementById('services');
    if (servicesEl) {
      servicesEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-espresso-950 text-champagne-100 font-sans selection:bg-champagne-500/30 selection:text-champagne-200 antialiased overflow-x-clip">
      
      {/* 1. Haute Luxury Navigation */}
      <LuxuryNavbar 
        onBookClick={() => handleOpenBooking()}
      />

      {/* 2. Main Hero: Scroll-Controlled Transformation Video Experience (GSAP ScrollTrigger) */}
      <HeroScrollTransformation 
        onBookClick={handleOpenBooking}
        onExploreServices={handleScrollToServices}
      />

      {/* 3. Curated Services Catalogue (Salon Highlights) — Placed directly after Hero */}
      <ServicesCatalogue 
        onSelectService={(serviceName, category) => handleOpenBooking(serviceName, category)}
      />

      {/* 4. Signature Experiences (The Hair Transformation, The Bridal Edit, etc.) */}
      <SignatureExperiences 
        onBookExperience={(expTitle, cat) => handleOpenBooking(expTitle, cat)}
      />

      {/* 5. Transparent Luxury Pricing Menu (INR ₹) */}
      <LuxuryPricingMenu 
        onBookItem={(itemName, cat) => handleOpenBooking(itemName, cat)}
      />

      {/* 6. Offers & Promotions Section */}
      <PromotionsSection 
        onClaimOffer={(offerTitle, cat) => handleOpenBooking(offerTitle, cat)}
      />

      {/* 7. Instagram Portfolio Archive ("Real Beauty. Real Transformations.") */}
      <InstagramPortfolio />

      {/* 8. Verified Customer Testimonials & 5.0 Google Scorecard */}
      <TestimonialsSection />

      {/* 9. Studio Location, Verified Hours & Interactive Contact (Pune) */}
      <LocationContact 
        onBookClick={() => handleOpenBooking()}
      />

      {/* 10. Studio Philosophy: "Look Good. Feel Good. Be You." (Placed at the end before Footer) */}
      <AboutSection 
        onBookClick={handleOpenBooking}
      />

      {/* 11. Luxury Footer */}
      <FooterSection 
        onBookClick={() => handleOpenBooking()}
      />

      {/* 12. Responsive VIP Booking Enquiry Modal */}
      <BookingModal 
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        preselectedService={preselectedService}
        preselectedCategory={preselectedCategory}
      />

    </div>
  );
}
