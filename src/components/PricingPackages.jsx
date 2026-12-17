import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Check, ShieldCheck, Zap, ArrowRight, Sparkles, Plus, X } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { trackPlanSelect } from '../lib/analytics';

const whatsapp = 'https://wa.me/917358618789?text=Hi%20Jagadish!%20I%20would%20like%20to%20discuss%20a%20website%20package%20for%20my%20business.';

const plans = [
  {
    name: 'Starter Edge',
    shortName: 'Starter',
    eyebrow: 'STARTER • 5 PAGES',
    summary: 'Fast 5-page site built for clinics, schools & local firms.',
    price: 'Personal quote',
    period: 'One-time build • Zero monthly retainers',
    popular: false,
    delivery: '2 Days',
    frontSurface:
      'bg-gradient-to-br from-[#06261D] via-[#0B1D1B] to-slate-950 text-white border border-emerald-400/50 shadow-[0_28px_65px_-16px_rgba(5,150,105,0.36)]',
    backSurface:
      'bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 text-slate-900 border border-emerald-200 shadow-lg',
    orbBg: 'bg-emerald-400/25',
    frontAccentText: 'text-emerald-300',
    frontBadge: 'bg-emerald-400/15 border-emerald-400/35 text-emerald-200',
    pillActive: 'bg-emerald-700 text-white shadow-md shadow-emerald-600/25',
    highlights: [
      'Up to 5 custom pages (≈0.5 MB)',
      '1-tap WhatsApp leads & Google setup',
      '10s phone edits + 100% code',
    ],
    includesPrevious: null,
    features: [
      'Up to 5 fast pages, written for your business',
      'A one-tap WhatsApp button on every page',
      'A light build — about 0.5 MB per page',
      'Edit your own text from your phone in 10 seconds',
      'Set up on Google Search and Google Maps',
      'You own the code and the domain, 100%',
      '30 days of post-launch fixes and support',
    ],
    notIncluded: [
      'A product catalogue or spec picker',
      'Visitor analytics — who visited and from where',
      'A client login area or member database',
    ],
    cta: 'Start Starter Edge',
  },
  {
    name: 'Growth Engine',
    shortName: 'Growth',
    eyebrow: 'RECOMMENDED',
    summary: 'Product catalog, visitor analytics & automated WhatsApp leads.',
    price: 'Personal quote',
    period: 'One-time build • Zero monthly retainers',
    popular: true,
    delivery: '2–3 Days',
    frontSurface:
      'bg-gradient-to-br from-[#2B0A1A] via-[#190C1D] to-slate-950 text-white border border-rose-400/60 shadow-[0_28px_65px_-16px_rgba(225,29,72,0.4)]',
    backSurface:
      'bg-gradient-to-br from-rose-50 via-white to-amber-50/70 text-slate-900 border border-rose-200 shadow-lg',
    orbBg: 'bg-rose-500/30',
    frontAccentText: 'text-rose-300',
    frontBadge: 'bg-rose-400/15 border-rose-400/35 text-rose-200',
    pillActive: 'bg-rose-600 text-white shadow-md shadow-rose-600/25',
    highlights: [
      'Everything in Starter Edge included',
      'Catalogue & instant quote funnel',
      'Visitor insights & speed report',
    ],
    includesPrevious: 'Everything in Starter Edge, PLUS:',
    features: [
      'A product or service catalogue with photos and specs',
      'One-tap WhatsApp orders and instant quote forms',
      'See who visited: their city, device and what they clicked',
      'A Lighthouse speed report handed to you at launch',
      'Change prices and photos yourself in 10 seconds',
      'Every new lead sent to WhatsApp and to your email',
      'Full code handover — no vendor lock-in',
    ],
    notIncluded: [
      'Secure logins for clients or students',
      'A custom web app built around your workflow',
      'Online payments — Stripe, Wise, cards & UPI',
    ],
    cta: 'Start Growth Engine',
  },
  {
    name: 'Custom Cloud',
    shortName: 'Custom',
    eyebrow: 'CUSTOM APPS',
    summary: 'Tailored web portals, logins, booking flows & online checkout.',
    price: 'Personal quote',
    period: 'One-time build • Zero monthly retainers',
    popular: false,
    delivery: '3–5 Days',
    frontSurface:
      'bg-gradient-to-br from-[#241807] via-[#17121E] to-slate-950 text-white border border-amber-400/50 shadow-[0_28px_65px_-16px_rgba(217,119,6,0.36)]',
    backSurface:
      'bg-gradient-to-br from-amber-50 via-white to-orange-50/70 text-slate-900 border border-amber-200 shadow-lg',
    orbBg: 'bg-amber-400/25',
    frontAccentText: 'text-amber-300',
    frontBadge: 'bg-amber-400/15 border-amber-400/35 text-amber-200',
    pillActive: 'bg-amber-600 text-white shadow-md shadow-amber-600/25',
    highlights: [
      'Custom web app around workflow',
      'Client/student logins & database',
      'Stripe, Wise, cards & UPI checkout',
    ],
    includesPrevious: 'Everything in Growth Engine, PLUS:',
    features: [
      'A custom web app built around how your business works',
      'Secure logins for your clients or students',
      'Booking, enquiry forms or live price calculators',
      'You plan it directly with Jagadish — no account managers',
      'Online payments: Stripe, Wise, cards, and UPI / Razorpay',
      'You own the code, the data and the domain',
      'No monthly software subscriptions, ever',
    ],
    cta: 'Scope Custom Cloud',
  },
];

export default function PricingPackages({ onOpenPrototypeModal }) {
  const [focusedIdx, setFocusedIdx] = useState(1);
  const [modalPlan, setModalPlan] = useState(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const touchStartRef = useRef(null);

  const openDetails = useCallback((plan, triggerEl) => {
    lastTriggerRef.current = triggerEl || document.activeElement;
    trackPlanSelect(plan.name, plan.price);
    setModalPlan(plan);
  }, []);

  const closeDetails = useCallback(() => {
    setModalPlan(null);
    if (lastTriggerRef.current && typeof lastTriggerRef.current.focus === 'function') {
      requestAnimationFrame(() => lastTriggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!modalPlan) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDetails();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalPlan, closeDetails]);

  const handleTouchStart = (e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        setFocusedIdx((i) => (i + 1) % plans.length);
      } else {
        setFocusedIdx((i) => (i + plans.length - 1) % plans.length);
      }
    }
  };

  return (
    <section
      id="pricing"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-white text-slate-900 border-t border-slate-200/80"
    >
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Clean Editorial Header */}
        <div className="text-center max-w-2xl mx-auto mb-9 sm:mb-12 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-slate-50 border border-slate-200 text-slate-700 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="uppercase tracking-wider">ONE-TIME BUILD • 100% CODE OWNERSHIP</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-950 leading-tight">
            Clear Packages.{' '}
            <span className="text-rose-600">Zero Monthly Bills.</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Swipe or select any tier below, then tap to inspect full inclusions and delivery timelines.
          </p>
        </div>

        {/* Fanned 3-Card Deck — Signature Colored Card Highlights + Swipe Support */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative h-[405px] sm:h-[420px] w-full flex items-center justify-center touch-pan-y select-none"
        >
          {plans.map((plan, idx) => {
            const isFront = idx === focusedIdx;
            const isLeft = idx === (focusedIdx + 2) % 3;

            const positionClasses = isFront
              ? 'left-1/2 -translate-x-1/2 translate-y-0 rotate-0 scale-100 z-20'
              : isLeft
                ? 'left-1/2 -translate-x-[76%] md:-translate-x-[148%] translate-y-4 -rotate-6 md:-rotate-3 scale-[0.88] md:scale-[0.94] z-10 opacity-95 hover:opacity-100 hover:z-30'
                : 'left-1/2 -translate-x-[24%] md:translate-x-[48%] translate-y-4 rotate-6 md:rotate-3 scale-[0.88] md:scale-[0.94] z-10 opacity-95 hover:opacity-100 hover:z-30';

            const visualSurface = isFront ? plan.frontSurface : plan.backSurface;

            return (
              <button
                key={plan.name}
                type="button"
                onClick={(e) => {
                  if (!isFront && typeof window !== 'undefined' && window.innerWidth < 768) {
                    setFocusedIdx(idx);
                    return;
                  }
                  setFocusedIdx(idx);
                  openDetails(plan, e.currentTarget);
                }}
                aria-label={`${plan.name} — Click to focus and view full inclusions`}
                className={`absolute top-4 w-[270px] sm:w-[310px] h-[355px] sm:h-[365px] p-0 bg-transparent border-0 text-left transition-all duration-300 ease-out cursor-pointer group ${positionClasses}`}
              >
                {/* Stationary outer hitbox prevents cursor edge-jitter while inner card lifts cleanly */}
                <div
                  className={`relative w-full h-full rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-transform duration-300 ease-out overflow-hidden group-hover:-translate-y-2 ${visualSurface}`}
                >
                {/* Decorative Background Glow & Dot Grid when Card is Centered & Highlighted */}
                {isFront && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        backgroundImage: 'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
                        backgroundSize: '18px 18px',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -top-14 -right-12 w-44 h-44 rounded-full blur-2xl ${plan.orbBg}`}
                    />
                  </>
                )}

                {/* Floating Popular Tag on Growth Engine */}
                {plan.popular && (
                  <span className="absolute -top-0.5 right-5 px-3 py-1 rounded-b-xl text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-600 text-white shadow-md flex items-center gap-1 whitespace-nowrap z-20">
                    <Sparkles className="w-3 h-3 text-amber-200" />
                    <span>Popular</span>
                  </span>
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-[0.14em] ${
                        isFront ? plan.frontAccentText : 'text-slate-600'
                      }`}
                    >
                      {plan.eyebrow}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold border px-2 py-0.5 rounded-full whitespace-nowrap ${
                        isFront
                          ? plan.frontBadge
                          : 'text-emerald-700 bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      <Zap className="w-2.5 h-2.5 fill-current" />
                      <span>{plan.delivery}</span>
                    </span>
                  </div>

                  <h3
                    className={`text-2xl font-black font-display tracking-tight mb-1 transition-colors ${
                      isFront ? 'text-white' : 'text-slate-950 group-hover:text-rose-600'
                    }`}
                  >
                    {plan.name}
                  </h3>

                  <p className={`text-xs leading-relaxed mb-3.5 ${isFront ? 'text-slate-300' : 'text-slate-600'}`}>
                    {plan.summary}
                  </p>

                  <div
                    className={`py-2 border-y mb-3 flex items-center justify-between gap-2 ${
                      isFront ? 'border-white/10' : 'border-slate-200/70'
                    }`}
                  >
                    <span
                      className={`text-sm font-extrabold font-display whitespace-nowrap ${
                        isFront ? 'text-white' : 'text-slate-950'
                      }`}
                    >
                      {plan.price}
                    </span>
                    <span className={`text-[10px] font-mono whitespace-nowrap ${isFront ? 'text-slate-300' : 'text-slate-500'}`}>
                      Zero retainer
                    </span>
                  </div>

                  <ul className="space-y-1.5">
                    {plan.highlights.map((item, hIdx) => (
                      <li
                        key={hIdx}
                        className={`flex items-start gap-2 text-xs leading-snug ${
                          isFront ? 'text-slate-100' : 'text-slate-700'
                        }`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 stroke-[2.5] ${
                            isFront ? plan.frontAccentText : 'text-emerald-600'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`relative z-10 pt-3 mt-3 border-t flex items-center justify-between text-xs font-mono font-bold transition-colors ${
                    isFront ? 'border-white/10 text-white' : 'border-slate-200/70 text-slate-950 group-hover:text-rose-600'
                  }`}
                >
                  <span>View Full Details</span>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                      isFront
                        ? 'bg-white text-slate-950 group-hover:bg-rose-500 group-hover:text-white'
                        : 'bg-slate-900/5 text-slate-900 group-hover:bg-rose-600 group-hover:text-white'
                    }`}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Single-Line Compact 1-Word Tier Switcher Pills (Never wraps on mobile!) */}
        <div className="mt-5 max-w-md mx-auto grid grid-cols-3 gap-2">
          {plans.map((plan, idx) => {
            const active = idx === focusedIdx;
            return (
              <button
                key={plan.name}
                type="button"
                onClick={() => setFocusedIdx(idx)}
                className={`py-2.5 px-2 min-h-[38px] rounded-full text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                  active
                    ? plan.pillActive
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-950'
                }`}
              >
                {plan.shortName}
              </button>
            );
          })}
        </div>

        {/* Compact Code Ownership & Handover Bar */}
        <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base text-slate-950">
                100% Source Code &amp; Domain Handover
              </h3>
              <p className="text-xs text-slate-600">
                GitHub repository, DNS, and cloud accounts transfer to your company name on launch day.
              </p>
            </div>
          </div>

          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <WhatsAppIcon className="w-4 h-4 fill-white" />
            <span>Ask on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Full Specification Modal when any Pricing Card is clicked */}
      {modalPlan &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-md"
            onClick={closeDetails}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pricing-modal-title"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-2xl p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-3 pb-4 mb-5 border-b border-slate-200">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-rose-600 block mb-1">
                    {modalPlan.eyebrow}
                  </span>
                  <h3
                    id="pricing-modal-title"
                    className="text-2xl sm:text-3xl font-black font-display text-slate-950 tracking-tight"
                  >
                    {modalPlan.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">{modalPlan.summary}</p>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeDetails}
                  aria-label="Close package details"
                  className="shrink-0 px-3 py-1.5 min-h-[36px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-mono font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>Close</span>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 mb-5">
                <div>
                  <div className="text-sm font-extrabold font-display text-slate-950">
                    {modalPlan.price}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    Fixed after one short scope call • Zero retainers
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <Zap className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                  <span>{modalPlan.delivery} Delivery</span>
                </span>
              </div>

              {modalPlan.includesPrevious && (
                <div className="mb-4 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-mono font-bold text-rose-800 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-rose-600 stroke-[3]" />
                  <span>{modalPlan.includesPrevious}</span>
                </div>
              )}

              <div className="mb-5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-3">
                  Included in {modalPlan.name}
                </span>
                <ul className="space-y-2.5">
                  {modalPlan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 leading-snug">
                      <span className="w-4 h-4 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 text-emerald-700 stroke-[3]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {modalPlan.notIncluded && (
                <div className="pt-4 border-t border-slate-100 mb-6">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                    Available in higher tiers
                  </span>
                  <ul className="space-y-2">
                    {modalPlan.notIncluded.map((item, nIdx) => (
                      <li key={nIdx} className="flex items-start gap-2.5 text-xs text-slate-500 leading-snug">
                        <span className="w-4 h-4 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                          <X className="w-2.5 h-2.5 text-slate-400 stroke-[2.5]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    closeDetails();
                    if (onOpenPrototypeModal) onOpenPrototypeModal();
                  }}
                  className="flex-1 py-3.5 px-5 rounded-2xl font-bold font-mono text-xs uppercase tracking-wider bg-slate-950 hover:bg-rose-600 text-white shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{modalPlan.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3.5 px-5 rounded-2xl font-bold font-mono text-xs uppercase tracking-wider bg-[#16A34A] hover:bg-[#15803D] text-white shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
