import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Check, ShieldCheck, Zap, ArrowRight, Sparkles, Plus, X } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { trackPlanSelect } from '../lib/analytics';

const whatsapp = 'https://wa.me/917358618789?text=Hi%20Jagadish!%20I%20would%20like%20to%20discuss%20a%20website%20package%20for%20my%20business.';

const plans = [
  {
    name: 'Starter Edge',
    shortName: 'Starter Edge',
    eyebrow: 'STARTER • 5 PAGES',
    summary: 'High-speed business website engineered for clinics, schools & firms.',
    price: 'Personal quote',
    period: 'One-time build • Zero monthly retainers',
    popular: false,
    delivery: '2 Days Delivery',
    highlights: [
      'Up to 5 custom mobile-first pages (≈0.5 MB)',
      '1-tap WhatsApp leads & Google setup',
      '10-second phone text editing + 100% code',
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
    shortName: 'Growth Engine',
    eyebrow: 'RECOMMENDED • BUSINESS',
    summary: 'Interactive product catalog, visitor analytics & automated WhatsApp leads.',
    price: 'Personal quote',
    period: 'One-time build • Zero monthly retainers',
    popular: true,
    delivery: '2–3 Days Delivery',
    highlights: [
      'Everything in Starter Edge included',
      'Product/service catalogue & quote funnel',
      'Visitor insights & Lighthouse speed report',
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
    shortName: 'Custom Cloud',
    eyebrow: 'CUSTOM APPS & PORTALS',
    summary: 'Tailored web portals, logins, booking engines & payment flows.',
    price: 'Personal quote',
    period: 'One-time build • Zero monthly retainers',
    popular: false,
    delivery: '3–5 Days Delivery',
    highlights: [
      'Custom web app around your workflow',
      'Client/student logins & database',
      'Stripe, Wise, cards & UPI / Razorpay checkout',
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
  // Default center-front card is Growth Engine (index 1) with Starter & Custom Cloud fanned behind
  const [focusedIdx, setFocusedIdx] = useState(1);
  const [modalPlan, setModalPlan] = useState(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);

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

  return (
    <section
      id="pricing"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-white text-slate-900 border-t border-slate-200/80"
    >
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Clean Editorial Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-white border border-slate-200 text-slate-700 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="uppercase tracking-wider">ONE-TIME BUILD • 100% CODE OWNERSHIP</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-950 leading-tight">
            Clear Packages.{' '}
            <span className="text-rose-600">Zero Monthly Bills.</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Tap any tier card to view complete scope inclusions, delivery timelines, and quote options.
          </p>
        </div>

        {/* Fanned 3-Card Deck — Center Card Elevated Front, Side Cards Fanned Behind */}
        <div className="relative h-[410px] sm:h-[420px] w-full flex items-center justify-center select-none">
          {plans.map((plan, idx) => {
            const isFront = idx === focusedIdx;
            const isLeft = idx === (focusedIdx + 2) % 3;

            const cardPosition = isFront
              ? 'left-1/2 -translate-x-1/2 translate-y-0 rotate-0 scale-100 z-20 bg-white border border-rose-300 ring-1 ring-rose-500/20 shadow-[0_28px_65px_-16px_rgba(15,23,42,0.20)] hover:-translate-y-1.5'
              : isLeft
                ? 'left-1/2 -translate-x-[76%] md:-translate-x-[148%] translate-y-4 -rotate-6 md:-rotate-3 scale-[0.88] md:scale-[0.94] z-10 bg-slate-50 border border-slate-200 shadow-lg opacity-95 hover:opacity-100 hover:-translate-y-1 hover:z-30'
                : 'left-1/2 -translate-x-[24%] md:translate-x-[48%] translate-y-4 rotate-6 md:rotate-3 scale-[0.88] md:scale-[0.94] z-10 bg-slate-50 border border-slate-200 shadow-lg opacity-95 hover:opacity-100 hover:-translate-y-1 hover:z-30';

            return (
              <button
                key={plan.name}
                type="button"
                onClick={(e) => {
                  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
                  if (!isDesktop && !isFront) {
                    setFocusedIdx(idx);
                    return;
                  }
                  openDetails(plan, e.currentTarget);
                }}
                aria-label={`${plan.name} — Click to view full inclusions`}
                className={`absolute top-4 w-[270px] sm:w-[310px] h-[355px] sm:h-[365px] rounded-3xl p-5 sm:p-6 flex flex-col justify-between text-left transition-all duration-300 ease-out cursor-pointer group ${cardPosition}`}
              >
                {/* Floating Popular Tag on Growth Engine */}
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-600 text-white shadow-md flex items-center gap-1 whitespace-nowrap">
                    <Sparkles className="w-3 h-3 text-amber-200" />
                    <span>Most Popular</span>
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-slate-500">
                      {plan.eyebrow}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                      <Zap className="w-2.5 h-2.5 text-emerald-600 fill-emerald-600" />
                      <span>{plan.delivery}</span>
                    </span>
                  </div>

                  <h3 className="text-2xl font-black font-display text-slate-950 tracking-tight mb-1 group-hover:text-rose-600 transition-colors">
                    {plan.name}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed mb-3.5">
                    {plan.summary}
                  </p>

                  <div className="py-2 border-y border-slate-100 mb-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold font-display text-slate-950 whitespace-nowrap">
                      {plan.price}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
                      Zero retainer
                    </span>
                  </div>

                  <ul className="space-y-1.5">
                    {plan.highlights.map((item, hIdx) => (
                      <li key={hIdx} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.5]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono font-bold text-slate-950 group-hover:text-rose-600 transition-colors">
                  <span>View Full Details</span>
                  <span className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-rose-600 group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile Tier Switcher Pills (keeps mobile thumb control crisp alongside fanned preview) */}
        <div className="flex md:hidden items-center justify-center gap-2 mt-5">
          {plans.map((plan, idx) => {
            const active = idx === focusedIdx;
            return (
              <button
                key={plan.name}
                type="button"
                onClick={() => setFocusedIdx(idx)}
                className={`px-3 py-2 min-h-[36px] rounded-full text-[11px] font-mono font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-950'
                }`}
              >
                {plan.shortName}
              </button>
            );
          })}
        </div>

        {/* Compact Code Ownership & Handover Bar */}
        <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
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
                  <span>{modalPlan.delivery}</span>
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
                  Included in {modalPlan.shortName}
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
