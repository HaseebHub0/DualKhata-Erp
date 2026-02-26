import React from 'react';
import HeroSection from '../components/landing/HeroSection';
import TrustBar from '../components/landing/TrustBar';
import HowItWorks from '../components/landing/HowItWorks';
import FeaturesGrid from '../components/landing/FeaturesGrid';
import WhyDualKhata from '../components/landing/WhyDualKhata';
import ModuleMarketplace from '../components/landing/ModuleMarketplace';
import PricingSection from '../components/landing/PricingSection';
import Testimonials from '../components/landing/Testimonials';
import FAQSection from '../components/landing/FAQSection';
import CTASection from '../components/landing/CTASection';
import ProblemsSection from '../components/landing/ProblemsSection';
import ModuleFeaturesSection from '../components/landing/ModuleFeaturesSection';
import ExploreFeatures from '../components/landing/ExploreFeatures';

const LandingPage = () => {
    return (
        <div className="bg-white dk-landing">
            {/* 1. Hero — dark, immersive with Stats and Parallax */}
            <HeroSection />

            {/* 2. Trust bar — quick social proof */}
            <TrustBar />

            {/* 3. Problems Section — Big Numbered Layout (Ongila Style) */}
            <ProblemsSection />

            {/* 4. Module Features — Alternating layout with mockups */}
            <ModuleFeaturesSection />

            {/* 5. Explore Features — 6 Icon Grid */}
            <ExploreFeatures />

            {/* 6. How It Works — 3 steps to get started */}
            <HowItWorks />

            {/* 7. Features Grid — 3D tilt hover cards */}
            <FeaturesGrid />

            {/* 8. Why DualKhata — manual vs DualKhata comparison */}
            <WhyDualKhata />

            {/* 9. Module Marketplace — horizontal scroll */}
            <ModuleMarketplace />

            {/* 10. Pricing — transparent plans */}
            <PricingSection />

            {/* 11. Testimonials — marquee cards + stats */}
            <Testimonials />

            {/* 12. FAQ — accordion */}
            <FAQSection />

            {/* 13. CTA — Tour & Final conversion */}
            <CTASection />
        </div>
    );
};

export default LandingPage;
