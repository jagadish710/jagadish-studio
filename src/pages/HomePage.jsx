import React, { lazy, Suspense } from 'react';
import {
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';
import Hero from '../components/Hero';
import ClientMarquee from '../components/ClientMarquee';

const EngineeringCrewSection = lazy(() => import('../components/EngineeringCrewSection'));
const BeforeAfterSection = lazy(() => import('../components/BeforeAfterSection'));
const FounderSpotlight = lazy(() => import('../components/FounderSpotlight'));
const PricingPackages = lazy(() => import('../components/PricingPackages'));
const FaqSection = lazy(() => import('../components/FaqSection'));

const whatsapp = 'https://wa.me/917358618789?text=Hi%20Jagadish!%20I%20would%20like%20to%20discuss%20a%20website%20for%20my%20business.';

export default function HomePage({ onOpenPrototypeModal, setActivePage }) {
  const navigateTo = (pageId) => {
    if (setActivePage) {
      setActivePage(pageId);
    }
  };

  return (
    <div className="space-y-0 text-slate-900 selection:bg-rose-500/15 selection:text-rose-900 bg-[#F8FAFC] relative">

      {/* 1. Opening Studio Hero & Live Production Preview */}
      <Hero
        onOpenPrototypeModal={onOpenPrototypeModal}
        onNavigateToWork={() => navigateTo('work')}
        onNavigateToSolutions={() => navigateTo('solutions')}
      />

      {/* 2. Verified Live Production Client Strip */}
      <ClientMarquee />

      {/* 3. Compact 4-Specialist Character Grid */}
      <Suspense fallback={<div className="min-h-[38vh]" aria-hidden="true" />}>
        <EngineeringCrewSection />
      </Suspense>

      {/* 4. Interactive Fanned 3-Card Engineering Comparison */}
      <Suspense fallback={<div className="min-h-[50vh]" aria-hidden="true" />}>
        <BeforeAfterSection />
      </Suspense>

      {/* 4. Minimal Founder Proof Strip linking to dedicated About Page */}
      <Suspense fallback={<div className="min-h-[30vh]" aria-hidden="true" />}>
        <FounderSpotlight
          onOpenPrototypeModal={onOpenPrototypeModal}
          onNavigateToAbout={() => navigateTo('about')}
        />
      </Suspense>

      {/* 5. Interactive Fanned Pricing Deck (Click Card for Full Details Modal) */}
      <Suspense fallback={<div className="min-h-[50vh]" aria-hidden="true" />}>
        <PricingPackages onOpenPrototypeModal={onOpenPrototypeModal} />
      </Suspense>

      {/* 6. Concise Key Questions */}
      <Suspense fallback={<div className="min-h-[40vh]" aria-hidden="true" />}>
        <FaqSection onOpenPrototypeModal={onOpenPrototypeModal} />
      </Suspense>

      {/* 7. Focused Final Conversion Banner */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-white text-slate-900 border-t border-slate-200/80 text-center">
        <div className="max-w-3xl mx-auto relative z-10 space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-semibold bg-rose-50 border border-rose-200 text-rose-800">
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            <span className="uppercase tracking-wider">NO MONTHLY RETAINERS • 100% YOUR CODE</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-tight font-display">
            Get a Website That Wins You Customers on{' '}
            <span className="text-emerald-700">WhatsApp.</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            We build your working prototype first. You test it on your mobile phone. If you love it, you pay once and own it 100% forever.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-sm bg-[#16A34A] hover:bg-[#15803D] text-white flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer font-mono"
            >
              <WhatsAppIcon className="w-5 h-5 fill-white text-white" />
              <span>Chat on WhatsApp</span>
            </a>

            <button
              onClick={onOpenPrototypeModal}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-sm bg-slate-950 hover:bg-rose-600 text-white flex items-center justify-center gap-2.5 shadow-lg transition-all cursor-pointer font-mono"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
