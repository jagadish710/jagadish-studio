import React, { useState } from 'react';
import { 
  ArrowRight, 
  Check, 
  Layers, 
  ShoppingBag, 
  PanelsTopLeft, 
  Sparkles, 
  Zap, 
  Smartphone, 
  Laptop,
  Lock
} from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';

const whatsapp = 'https://wa.me/917358618789?text=Hi%20Jagadish!%20I%20would%20like%20to%20discuss%20a%20website%20for%20my%20business.';

export default function SolutionsPage({ onOpenPrototypeModal }) {
  const [activeViews, setActiveViews] = useState({
    0: 'mobile',
    1: 'mobile',
    2: 'mobile',
  });

  const toggleView = (idx, view) => {
    setActiveViews((prev) => ({ ...prev, [idx]: view }));
  };

  const offers = [
    {
      icon: PanelsTopLeft,
      solutionNum: '01',
      title: 'High-Speed Website for Your Business',
      tagline: 'Ideal for clinics, local businesses, schools, and professional practices.',
      desc: 'A beautiful, modern website designed to make your business look established, win customer trust, and make it effortless for visitors to reach you.',
      desktopImage: '/images/pms_real.webp',
      mobileImage: '/images/pms_mobile_real.webp',
      badge: 'Most Popular for Local Businesses',
      theme: {
        cardBg: 'bg-white',
        border: 'border-rose-200 hover:border-rose-400',
        glow: 'from-rose-400/20 via-pink-400/10 to-transparent',
        dotColor: 'rgba(225, 29, 72, 0.12)',
        tagBg: 'bg-rose-50 text-rose-800 border-rose-200',
        speedTag: 'bg-rose-50 text-rose-800 border-rose-200',
        topBar: 'from-rose-500 via-pink-500 to-amber-500',
        iconBox: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/20',
      },
      points: [
        'Built to a strict speed budget — fast on any mobile phone',
        'Direct 1-tap WhatsApp button for instant customer enquiries',
        'Change text, prices, and announcements from your phone in 10 seconds',
        'Setup on Google Search & Google Maps so local customers find you',
        '100% full ownership — zero recurring monthly agency fees forever',
      ],
      chatPreview: 'Hi! I saw your website and would like to book an appointment.',
      stats: [
        { label: 'Page Weight', val: '≈0.5 MB' },
        { label: 'Monthly Retainer', val: 'Zero / Month' },
        { label: 'Enquiry Flow', val: '1-Tap WhatsApp' },
      ],
    },
    {
      icon: ShoppingBag,
      solutionNum: '02',
      title: 'Interactive Catalog & WhatsApp Store',
      tagline: 'Ideal for retailers, wholesalers, distributors, and manufacturers.',
      desc: 'Display your entire product line with high-resolution photos, prices, and specifications. Customers browse smoothly and place orders or ask for price quotes directly through WhatsApp.',
      desktopImage: '/images/storefront_catalog.webp',
      mobileImage: '/images/storefront_catalog.webp',
      badge: 'Zero Cart Drop-Offs',
      theme: {
        cardBg: 'bg-white',
        border: 'border-emerald-200 hover:border-emerald-400',
        glow: 'from-emerald-400/20 via-teal-400/10 to-transparent',
        dotColor: 'rgba(16, 185, 129, 0.12)',
        tagBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        speedTag: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        topBar: 'from-emerald-500 via-teal-500 to-cyan-500',
        iconBox: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20',
      },
      points: [
        'Clean product catalog with clear photos, specs, and prices',
        '1-tap WhatsApp order button bypassing confusing checkout forms',
        'Lean pages with zero plugin lag or frustrating delays',
        'Easily add new products and edit prices from your smartphone',
        'No monthly Shopify or agency fees — you keep 100% of your profit',
      ],
      chatPreview: 'Hello! I want to order 2 units of this item. Can you confirm price?',
      stats: [
        { label: 'Checkout Flow', val: '1-Tap WhatsApp' },
        { label: 'Plugin Bloat', val: '0 Plugins' },
        { label: 'Monthly Retainer', val: 'Zero / Month' },
      ],
    },
    {
      icon: Layers,
      solutionNum: '03',
      title: 'Custom Apps & Client Member Portals',
      tagline: 'Ideal for sports academies, medical suppliers, and growing companies.',
      desc: 'Custom web apps, member portals, and student registries (proven live on pmssolution.co.in and upskskarate.com). Built with precision to run smoothly on any device.',
      desktopImage: '/images/upsks_real.webp',
      mobileImage: '/images/upsks_mobile_real.webp',
      badge: 'Custom Cloud Architecture',
      theme: {
        cardBg: 'bg-white',
        border: 'border-indigo-200 hover:border-indigo-400',
        glow: 'from-indigo-400/20 via-purple-400/10 to-transparent',
        dotColor: 'rgba(99, 102, 241, 0.12)',
        tagBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        speedTag: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        topBar: 'from-indigo-500 via-purple-500 to-sky-500',
        iconBox: 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/20',
      },
      points: [
        'Customer quote enquiries delivered straight to your WhatsApp & email',
        'Private dashboard to manage students, inventory, or client bookings',
        'Engineered with Amazon & Google AI big-tech precision',
        'Speed-budgeted build, Lighthouse-audited before launch',
        'Full transfer of code and database on launch day — 100% owned by you',
      ],
      chatPreview: 'Hi Sensei! Want to enrol my daughter in evening karate batch.',
      stats: [
        { label: 'Lead Delivery', val: 'Instant' },
        { label: 'Architecture', val: 'Direct Founder' },
        { label: 'Ongoing Retainers', val: 'Zero Forever' },
      ],
    },
  ];

  return (
    <div className="pt-24 sm:pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-slate-900">
      
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold mb-4 bg-white border border-slate-200 text-slate-800 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-rose-600" />
          <span className="uppercase tracking-wider">SOLUTIONS FOR YOUR BUSINESS</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-display text-slate-950 tracking-tight mb-4 leading-tight">
          Websites Built to Turn Visitors Into{' '}
          <span className="text-rose-600">
            Paying Customers.
          </span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto">
          No complicated tech jargon. We build fast, beautiful websites that make your business look credible, load instantly on mobile, and let customers reach you directly on WhatsApp. One-time build, zero monthly fees.
        </p>
      </div>

      {/* Solutions Cards */}
      <div className="space-y-10 sm:space-y-14">
        {offers.map((offer, idx) => {
          const Icon = offer.icon;
          const currentView = activeViews[idx] || 'mobile';

          return (
            <article
              key={offer.title}
              className={`rounded-3xl border-2 ${offer.theme.cardBg} ${offer.theme.border} p-6 sm:p-9 shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all duration-300 ease-out grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative overflow-hidden group`}
            >
              {/* Top Color Accent Strip + Subtle Dot Pattern & Ambient Corner Glow */}
              <div aria-hidden="true" className={`pointer-events-none absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${offer.theme.topBar}`} />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  backgroundImage: `radial-gradient(${offer.theme.dotColor} 1.2px, transparent 1.2px)`,
                  backgroundSize: '20px 20px',
                }}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl bg-gradient-to-br ${offer.theme.glow}`}
              />

              {/* Left Column: Solution Narrative & Value */}
              <div className="lg:col-span-7 space-y-5 text-left relative z-10">
                
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl ${offer.theme.iconBox} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600">
                    SOLUTION {offer.solutionNum}
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${offer.theme.tagBg}`}>
                    {offer.badge}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-3xl font-extrabold font-display text-slate-950 tracking-tight leading-tight mb-2">
                    {offer.title}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-rose-600 mb-2">
                    {offer.tagline}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {offer.desc}
                  </p>
                </div>

                {/* Feature Checklist */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {offer.points.map((point, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-2 text-xs text-slate-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                {/* Micro Metrics Badges */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {offer.stats.map((st, sIdx) => (
                    <div key={sIdx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">
                        {st.label}
                      </span>
                      <strong className="text-xs font-bold text-slate-950 font-display">
                        {st.val}
                      </strong>
                    </div>
                  ))}
                </div>

                {/* Actions - 100% Side-by-Side on Mobile */}
                <div className="pt-2 flex flex-row items-center gap-2 sm:gap-3 w-full">
                  <button
                    onClick={onOpenPrototypeModal}
                    className="flex-1 sm:flex-initial px-4 sm:px-5 py-2.5 min-h-[40px] rounded-xl font-bold text-[11px] sm:text-xs bg-slate-950 hover:bg-rose-600 text-white shadow-sm active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Scope This Build</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>

                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial px-4 py-2.5 min-h-[40px] rounded-xl text-[11px] sm:text-xs font-semibold bg-[#16A34A] hover:bg-[#15803D] text-white flex items-center justify-center gap-1.5 shadow-sm transition-all whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 fill-white shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </div>

              </div>

              {/* Right Column: Distinct Multi-Device Interactive Canvas */}
              <div className="lg:col-span-5 flex flex-col items-center relative z-10">
                
                {/* Device Switcher Pills */}
                <div className="w-full flex items-center justify-between mb-3 px-1">
                  <span className="text-[11px] font-mono text-slate-500 font-semibold">Interactive Mockup:</span>
                  <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-mono">
                    <button
                      type="button"
                      aria-pressed={currentView === 'mobile'}
                      onClick={() => toggleView(idx, 'mobile')}
                      className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                        currentView === 'mobile'
                          ? 'bg-rose-600 text-white font-bold shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Smartphone className="w-3 h-3" />
                      <span>Phone View</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={currentView === 'desktop'}
                      onClick={() => toggleView(idx, 'desktop')}
                      className={`px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                        currentView === 'desktop'
                          ? 'bg-rose-600 text-white font-bold shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Laptop className="w-3 h-3" />
                      <span>Desktop View</span>
                    </button>
                  </div>
                </div>

                {/* Genuinely Different Mockup Frames based on selected view */}
                {currentView === 'mobile' ? (
                  
                  /* 1. Authentic iPhone 16 Pro Mockup Frame */
                  <div className="w-[260px] sm:w-[280px] rounded-[44px] bg-slate-950 border-[6px] border-slate-800 p-2.5 shadow-2xl shadow-slate-300/60 relative animate-fade-in">
                    {/* Dynamic Island */}
                    <div className="w-20 h-4 bg-slate-900 rounded-full mx-auto mb-2 flex items-center justify-end px-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400/90 animate-pulse" />
                    </div>

                    {/* Phone Screen: Authentic 1:1 Mobile Screenshot */}
                    <div className="relative rounded-[32px] overflow-hidden aspect-[9/18.5] bg-slate-900 group">
                      <img
                        src={offer.mobileImage}
                        alt={`${offer.title} Mobile Screen`}
                        width="460"
                        height="1024"
                        fetchPriority={idx === 0 ? 'high' : 'auto'}
                        decoding="sync"
                        className="w-full h-full object-cover object-top"
                      />
                      
                      {/* Floating WhatsApp Lead simulation card */}
                      <div className="absolute bottom-3 left-2.5 right-2.5 p-2.5 rounded-xl bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 shadow-lg text-left">
                        <div className="flex items-center gap-1.5 mb-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          <span className="text-[9px] font-mono font-bold text-emerald-400">1-TAP WHATSAPP ENQUIRY</span>
                        </div>
                        <p className="text-[9.5px] text-white font-medium line-clamp-2">"{offer.chatPreview}"</p>
                      </div>
                    </div>

                    {/* Home Indicator Bar */}
                    <div className="w-20 h-1 bg-white/40 mx-auto mt-2 rounded-full" />
                  </div>

                ) : (

                  /* 2. Authentic MacBook Pro Glass Frame */
                  <div className="w-full rounded-2xl bg-slate-900 border-2 border-slate-700 p-2.5 shadow-2xl shadow-slate-300/60 relative animate-fade-in">
                    {/* Laptop Chrome Bar */}
                    <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-white/10 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      </div>

                      <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950 border border-white/10 text-[10px] font-mono text-slate-300">
                        <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                        <span>https://merqurie.com</span>
                      </div>

                      <span className="text-[9px] font-mono font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded-md border border-emerald-500/40 flex items-center gap-1">
                        <Zap className="w-2.5 h-2.5 text-emerald-400" />
                        <span>Speed-Budgeted</span>
                      </span>
                    </div>

                    {/* Desktop Viewport */}
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-950">
                      <img
                        src={offer.desktopImage}
                        alt={`${offer.title} Desktop Screen`}
                        width="1080"
                        height="675"
                        fetchPriority={idx === 0 ? 'high' : 'auto'}
                        decoding="sync"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    {/* Laptop Notch */}
                    <div className="w-24 h-1 bg-white/20 mx-auto mt-2 rounded-full" />
                  </div>

                )}

              </div>

            </article>
          );
        })}
      </div>

      {/* Rich Dark Studio Bottom CTA */}
      <div className="mt-14 p-6 sm:p-9 rounded-3xl bg-gradient-to-br from-[#230914] via-[#12162A] to-slate-950 border border-rose-500/30 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <div className="relative z-10">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-300 block mb-1">
            PERSONAL WRITTEN PROPOSAL
          </span>
          <h2 className="text-xl sm:text-2xl font-black font-display text-white">
            Not sure which package fits your business?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Tell us your industry and goals. We will recommend the simplest scope with a clear fixed investment.
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto shrink-0">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-3 min-h-[40px] rounded-2xl font-bold text-xs font-mono bg-[#16A34A] hover:bg-[#15803D] text-white inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <WhatsAppIcon className="w-4 h-4 fill-white" />
            <span>Chat on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onOpenPrototypeModal}
            className="w-full sm:w-auto px-5 py-3 min-h-[40px] rounded-2xl font-bold text-xs font-mono bg-white hover:bg-rose-500 hover:text-white text-slate-950 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Start Your Project</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
}
