import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Zap,
  Smartphone,
  Sparkles,
  Smile,
  ShoppingBag,
  X,
} from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';

// Lazy-load interactive guide popup only when clicked, keeping Hero paint razor-fast.
const TalkingTomLuffyMascot = lazy(() => import('./TalkingTomLuffyMascot'));
import { trackSampleRequest, trackLeadClick } from '../lib/analytics';

const whatsapp = 'https://wa.me/917358618789?text=Hi%20Jagadish!%20I%20would%20like%20to%20discuss%20a%20website%20for%20my%20business.';

export default function Hero({ onOpenPrototypeModal }) {
  const [showMascotPopup, setShowMascotPopup] = useState(false);
  const [activeShowcase, setActiveShowcase] = useState('pms');

  const closeMascotPopup = useCallback(() => {
    setShowMascotPopup(false);
    if (window.history.state?.merqModal === 'guide') {
      window.history.back();
    }
  }, []);

  useEffect(() => {
    if (!showMascotPopup) return;

    // Push a lightweight history entry so mobile back-swipe closes the popup instead of leaving the site
    if (window.history.state?.merqModal !== 'guide') {
      window.history.pushState({ merqModal: 'guide' }, '');
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeMascotPopup();
    };
    const onPopState = () => {
      setShowMascotPopup(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    };
  }, [showMascotPopup, closeMascotPopup]);

  const showcases = {
    pms: {
      headlinePrefix: 'Your Competitors Have Slow Sites.',
      headlineAccent: 'We Engineer Fast, Lean Sites.',
      subtext: 'Every extra second of mobile load time costs you buyers. For PMS Solution Healthcare we shipped a lean, speed-budgeted build with 1-tap WhatsApp quotes for ICU beds — and zero monthly retainers.',
      title: 'PMS Solution | Hospital Medical Equipment Sales & Rentals',
      speed: 'Speed-Budgeted Build',
      desc: 'Live Chennai healthcare portal managing ICU beds, oxygen concentrators, and hospital setup inquiries with instant WhatsApp lead routing.',
      image: '/images/pms_real.webp',
      mobileImage: '/images/pms_mobile_real.webp',
      badge: 'Live Production: pmssolution.co.in',
      client: 'Healthcare & Medical Equipment • Chennai',
      url: 'https://pmssolution.co.in',
    },
    upsks: {
      headlinePrefix: 'Martial Arts & Student Academy.',
      headlineAccent: '1,000+ Enrolled Students.',
      subtext: 'From class timetables to international tournament rosters, we built UPSKS Karate to eliminate administrative chaos, rank #1 on Google, and route parents straight to chief instructors on a lean, fast build.',
      title: 'Unique Power Shito-Ryu Karate School (UPSKS)',
      speed: 'Speed-Budgeted Build',
      desc: 'Live sports academy platform connecting students across India to international Japanese martial arts heritage, belt rosters, and direct parent WhatsApp communication.',
      image: '/images/upsks_real.webp',
      mobileImage: '/images/upsks_mobile_real.webp',
      badge: 'Live Production: upskskarate.com',
      client: 'Martial Arts & Student Platform • India',
      url: 'https://upskskarate.com',
    },
    admin: {
      headlinePrefix: '10-Second Phone Admin Cockpit.',
      headlineAccent: 'Zero Developer Delays.',
      subtext: 'Never wait 5 days for a web developer to change a price or text. Log into your phone admin cockpit, edit any announcement in 10 seconds, and own 100% of your platform with zero monthly retainer contracts.',
      title: 'Self-Serve Mobile Visual Admin Cockpit',
      speed: '10s Edit Latency',
      desc: 'Update headlines, product prices, announcements, and catalog photos directly from your phone with zero developer dependency.',
      image: '/images/cockpit_cms.webp',
      mobileImage: '/images/cockpit_cms.webp',
      badge: 'Zero Ongoing Retainers',
      client: 'Proprietary Visual Content Management',
      url: null,
    },
    ecommerce: {
      headlinePrefix: 'Instant 1-Tap WhatsApp Store.',
      headlineAccent: 'Zero Cart Abandonment.',
      subtext: 'Sell products directly on mobile with an interactive visual catalog. Customers tap 1 button on WhatsApp to order or request quotes—zero confusing checkouts, zero monthly Shopify fees.',
      title: 'Interactive E-Commerce & Product Catalog',
      speed: 'One-Tap Checkout',
      desc: 'Instant one-tap WhatsApp order flow with dynamic spec configurator and inventory management.',
      image: '/images/storefront_catalog.webp',
      mobileImage: '/images/storefront_catalog.webp',
      badge: '1-Tap WhatsApp Commerce',
      client: 'Direct WhatsApp Commerce',
      url: null,
    },
  };

  const current = showcases[activeShowcase];

  return (
    <section className="relative overflow-hidden bg-[#F8FAFC] text-slate-900">
      {/* ─── FULL-BLEED EXECUTIVE STUDIO OPENING STAGE (FIRST-IMPRESSION HERO) ─── */}
      <div className="relative w-full min-h-[78svh] sm:min-h-[82vh] pt-24 sm:pt-32 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center overflow-hidden bg-[#050912] text-white">
        {/* Ultra-Lightweight High-Craft Studio Backdrop Image */}
        <picture className="pointer-events-none select-none absolute inset-0 w-full h-full">
          <source media="(min-width: 768px)" srcSet="/images/hero-studio-bg.webp" />
          <img
            src="/images/hero-studio-mobile.webp"
            alt="Merqurie Executive Engineering Studio"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover object-[65%_center] md:object-center scale-[1.01]"
          />
        </picture>

        {/* Lightweight Scrim for Crisp White Typography While Keeping Studio Backdrop Clearly Visible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050912]/55 via-[#050912]/35 to-[#050912]/58 md:from-[#050912]/65 md:via-[#050912]/42 md:to-[#050912]/70"
        />

        {/* Centered Executive Authority Copy & Conversion Actions */}
        <div className="relative z-10 max-w-4xl mx-auto w-full text-center flex flex-col items-center">
          {/* Authority Credential Eyebrow */}
          <div className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-1.5 rounded-full text-[9.5px] sm:text-xs font-mono font-semibold mb-5 sm:mb-6 bg-white/10 border border-white/20 text-emerald-200 backdrop-blur-md shadow-lg max-w-full">
            <span className="flex h-2 w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="tracking-[0.03em] sm:tracking-wider uppercase text-center leading-snug">
              EX-AMAZON ENGINEER • GOOGLE AI EVALUATOR • ZERO RETAINERS
            </span>
          </div>

          {/* Primary Authoritative Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-[4rem] font-black tracking-tight text-white leading-[1.08] mb-4 sm:mb-5 font-display drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
            Websites Engineered for{' '}
            <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-emerald-200 bg-clip-text text-transparent block sm:inline">
              Speed, Trust &amp; Clients.
            </span>
          </h1>

          {/* Clear Direct-Builder Promise */}
          <p className="text-[13.5px] sm:text-base md:text-lg text-slate-200 max-w-[46rem] leading-relaxed mb-7 sm:mb-8 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            Hand-coded by an ex-Amazon &amp; Google Gemini AI systems engineer — no bloated templates, no monthly lock-in. Test your live prototype on your phone{' '}
            <span className="whitespace-nowrap">in 24 hours.</span>
          </p>

          {/* High-Contrast Dual Action Buttons (Mirrored Reference Layout + Tactile Guide) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md sm:max-w-none sm:w-auto">
            <button
              onClick={() => {
                trackSampleRequest('Hero');
                onOpenPrototypeModal();
              }}
              className="w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-bold text-sm sm:text-base bg-white hover:bg-slate-100 text-slate-950 shadow-[0_14px_34px_rgba(0,0,0,0.45)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>Enquire Now</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackLeadClick('Hero', 'WhatsApp')}
              className="w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-bold text-sm sm:text-base bg-[#16A34A] hover:bg-[#15803D] text-white shadow-[0_12px_30px_rgba(22,163,74,0.35)] active:scale-95 transition-all flex items-center justify-center gap-2 border border-emerald-300/40 whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 sm:w-5 sm:h-5 fill-white shrink-0" />
              <span>WhatsApp Us</span>
            </a>

            <button
              type="button"
              onClick={() => setShowMascotPopup(true)}
              className="relative overflow-hidden w-full sm:w-auto px-5 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-slate-950 border-2 border-amber-100 shadow-[0_5px_0_#b45309,0_14px_30px_rgba(245,158,11,0.42)] hover:brightness-105 hover:shadow-[0_6px_0_#b45309,0_16px_34px_rgba(245,158,11,0.5)] active:translate-y-[3px] active:shadow-[0_2px_0_#b45309] transition-all flex items-center justify-center gap-2 text-xs sm:text-sm font-display font-black whitespace-nowrap cursor-pointer group"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/65 to-transparent skew-x-[-22deg] animate-gold-sheen"
              />
              <Smile className="relative z-10 w-4 h-4 text-slate-950 shrink-0 group-hover:rotate-12 transition-transform" />
              <span className="relative z-10">Interactive Guide</span>
              <span className="relative z-10 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-mono font-extrabold uppercase tracking-wider shadow-xs">
                Play
              </span>
            </button>
          </div>

          {/* 4 Glass Authority Proof Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-8 sm:mt-10 w-full max-w-3xl">
            <div className="p-3 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-md text-center">
              <div className="font-display text-lg sm:text-xl font-bold text-emerald-300">≈0.5 MB</div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 font-semibold font-mono">Mobile Page Weight</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-md text-center">
              <div className="font-display text-lg sm:text-xl font-bold text-amber-300">Direct Build</div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 font-semibold font-mono">Zero Outsourcing</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-md text-center">
              <div className="font-display text-lg sm:text-xl font-bold text-white">24 Hours</div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 font-semibold font-mono">Working Prototype</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-md text-center">
              <div className="font-display text-lg sm:text-xl font-bold text-white">100%</div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 font-semibold font-mono">Code Ownership</div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── LIVE PRODUCTION SHOWCASE & WORKSTATION FRAME ON CLEAN LIGHT SURFACE ─── */}
      <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-14 sm:pb-20">
        {/* Section Heading + Dynamic Showcase Selector */}
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center mb-7 sm:mb-9">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-rose-600 mb-2">
            PROVEN IN LIVE PRODUCTION
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeShowcase}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center"
            >
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-950 leading-tight mb-2 font-display">
                {current.headlinePrefix}{' '}
                <span className="font-serif italic font-normal text-rose-600 block sm:inline">
                  {current.headlineAccent}
                </span>
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-slate-600 max-w-2xl leading-relaxed mb-5">
                {current.subtext}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Interactive Live Case Selector Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: 'pms', label: 'PMS Healthcare', icon: ShieldCheck, color: 'text-teal-600' },
              { id: 'upsks', label: 'UPSKS Karate', icon: Zap, color: 'text-rose-600' },
              { id: 'admin', label: 'Mobile Admin', icon: Smartphone, color: 'text-indigo-600' },
              { id: 'ecommerce', label: '1-Tap Orders', icon: ShoppingBag, color: 'text-amber-600' },
            ].map((pill) => {
              const isActive = activeShowcase === pill.id;
              const Icon = pill.icon;
              return (
                <button
                  key={pill.id}
                  onClick={() => setActiveShowcase(pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-medium transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-rose-50 text-rose-700 border-2 border-rose-500 font-bold shadow-sm scale-105'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900 shadow-xs'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${pill.color} shrink-0`} />
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Floating Modern Device Workstation Frame */}
        <div className="w-full relative group">
          <div className="absolute -inset-4 sm:-inset-6 bg-gradient-to-r from-rose-400/15 via-cyan-400/15 to-purple-400/15 rounded-3xl blur-2xl pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity duration-700" />

          <div className="relative rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white p-2 sm:p-3 shadow-2xl shadow-slate-300/60 backdrop-blur-xl">
            
            {/* Top Modern Browser Chrome Bar */}
            <div className="px-3 sm:px-4 py-2.5 bg-slate-50/90 rounded-t-xl sm:rounded-t-2xl border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/90" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/90" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/90" />
                </div>
                
                {/* Search Address Pill */}
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-mono text-slate-700 shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>https://{current.url ? current.url.replace('https://', '') : 'merqurie.com'}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-full font-semibold">
                  {current.badge}
                </span>
                {current.url && (
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-mono text-rose-700 hover:text-rose-900 inline-flex items-center gap-1 bg-rose-50 border border-rose-300 px-3 py-1 min-h-[26px] rounded-full font-semibold transition-colors"
                  >
                    <span>Visit Live</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Showcase Preview Display */}
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-b-xl sm:rounded-b-2xl bg-slate-900 overflow-hidden group/canvas">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.image}
                  src={current.image}
                  alt={current.title}
                  fetchPriority="high"
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-103"
                />
              </AnimatePresence>

              {/* Top Floating Edge Speed Chip - ZERO EMOJIS */}
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 hidden sm:block">
                <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-white/95 text-emerald-700 border border-emerald-300 backdrop-blur-md shadow-lg flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                  <span>{current.speed}</span>
                </span>
              </div>

              {/* Overlapping Floating Smartphone Mockup in Foreground (Authentic 1:1 mobile layout!) */}
              <div className="absolute -bottom-3 sm:-bottom-4 right-3 sm:right-6 w-[110px] sm:w-[145px] md:w-[160px] aspect-[9/18] rounded-[1.4rem] sm:rounded-[1.7rem] bg-slate-950 p-1 sm:p-1.5 shadow-2xl ring-2 ring-slate-800 z-20 group-hover:-translate-y-2 group-hover:scale-103 transition-all duration-500 ease-out pointer-events-none">
                <div className="w-full h-full rounded-[1.1rem] sm:rounded-[1.35rem] overflow-hidden relative bg-slate-900 border border-slate-800">
                  <img
                    src={current.mobileImage || current.image}
                    alt={`${current.title} Mobile View`}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute bottom-2 inset-x-2 z-20">
                    <div className="py-1 px-1.5 rounded-full bg-[#25D366] text-emerald-950 text-[7px] font-mono font-bold flex items-center justify-center gap-1 shadow-md">
                      <span>Direct WhatsApp</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Modern Floating Glass Details Card */}
              <div className="absolute left-3 sm:left-5 bottom-3 sm:bottom-5 max-w-[calc(100%-130px)] sm:max-w-[calc(100%-180px)] p-3 sm:p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left z-10">
                <div>
                  <h2 className="text-xs sm:text-sm md:text-base font-bold font-display text-slate-950 tracking-tight truncate">
                    {current.title}
                  </h2>
                  <p className="text-[10px] sm:text-xs text-slate-600 line-clamp-1 mt-0.5">
                    {current.desc}
                  </p>
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>

      {/* Interactive Guide Pop-Up Modal — Portaled to body above fixed Navbar & MobileBottomNav */}
      {showMascotPopup && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/90 backdrop-blur-md"
          onClick={closeMascotPopup}
          role="dialog"
          aria-modal="true"
          aria-label="Merqurie Interactive Guide"
        >
          <div
            className="relative w-full max-w-[490px] max-h-[92dvh] overflow-y-auto rounded-3xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Always-Visible Sticky Mobile Top Bar with Prominent Close Button */}
            <div className="sticky top-0 z-40 flex items-center justify-between px-3 py-2 mb-2 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-white/15 shadow-lg">
              <span className="text-[11px] font-mono font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Interactive Mode</span>
              </span>
              <button
                type="button"
                onClick={closeMascotPopup}
                aria-label="Close Interactive Guide"
                className="px-3.5 py-1.5 min-h-[36px] rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
              >
                <span>Close</span>
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            <Suspense
              fallback={
                <div className="w-full h-[420px] rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-center text-xs font-mono text-slate-300">
                  Loading interactive guide...
                </div>
              }
            >
              <TalkingTomLuffyMascot onOpenPrototypeModal={() => {
                closeMascotPopup();
                if (onOpenPrototypeModal) onOpenPrototypeModal();
              }} />
            </Suspense>

            {/* Thumb-Friendly Bottom Return Button for Mobile Phones */}
            <button
              type="button"
              onClick={closeMascotPopup}
              className="mt-2.5 w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-[0.99] border border-white/15 text-white text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <X className="w-4 h-4" />
              <span>Close &amp; Return to Page</span>
            </button>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        @keyframes goldSheenSweep {
          0%, 55% { transform: translateX(-120%) skewX(-22deg); }
          100% { transform: translateX(340%) skewX(-22deg); }
        }
        .animate-gold-sheen {
          animation: goldSheenSweep 3.4s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
