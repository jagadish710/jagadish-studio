import React, { useState } from 'react';
import { Check, Smartphone, Zap, Lock } from 'lucide-react';

const pillars = [
  {
    id: 'speed',
    step: '01 • Speed Budget',
    icon: Zap,
    metric: '≈0.5 MB vs 4–6 MB',
    title: 'Zero Plugin Bloat',
    summary: 'Hand-coded static edge pages open reliably on mobile 4G/5G without waiting on bloated WordPress themes.',
    bullets: [
      'Clean semantic HTML & asset budgets',
      'Zero heavy builders or slow PHP calls',
    ],
  },
  {
    id: 'leads',
    step: '02 • Direct Leads',
    icon: Smartphone,
    metric: '1-Tap Inquiry',
    title: 'WhatsApp-First Conversion',
    summary: 'Visitors tap straight into your WhatsApp chat instead of abandoning 8-field forms.',
    bullets: [
      'Pre-filled service context per inquiry',
      'Built for smartphone thumb reach first',
    ],
  },
  {
    id: 'ownership',
    step: '03 • Zero Retainers',
    icon: Lock,
    metric: '100% Yours',
    title: '10s Phone Edits',
    summary: 'Change headlines, prices, and offers yourself from your phone in seconds.',
    bullets: [
      'Full GitHub repository & domain transfer',
      'No monthly maintenance retainer fees',
    ],
  },
];

export default function BeforeAfterSection() {
  // Default center-front card is Direct Leads (index 1), flanking Speed & Ownership backwards
  const [activeIdx, setActiveIdx] = useState(1);

  return (
    <section
      id="before-after"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-white text-slate-900 border-t border-slate-200/80"
    >
      <div className="max-w-5xl mx-auto">
        {/* Clean Editorial Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-2.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-rose-600 block">
            WHY BUSINESSES SWITCH
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-tight">
            Built for Speed.{' '}
            <span className="text-rose-600">Engineered to Convert.</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Three core engineering shifts that replace sluggish templates and monthly retainers.
          </p>
        </div>

        {/* Fanned 3-Card Interactive Deck (Center Elevated, Sides Angled Behind) */}
        <div className="relative h-[365px] sm:h-[385px] w-full flex items-center justify-center select-none">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            const isCenter = idx === activeIdx;
            const isLeft = idx === (activeIdx + 2) % 3;

            const positionClasses = isCenter
              ? 'left-1/2 -translate-x-1/2 translate-y-0 rotate-0 scale-100 z-20 bg-white border border-rose-300 ring-1 ring-rose-100 shadow-[0_24px_55px_-14px_rgba(15,23,42,0.18)]'
              : isLeft
                ? 'left-1/2 -translate-x-[76%] md:-translate-x-[148%] translate-y-4 -rotate-6 md:-rotate-3 scale-[0.88] md:scale-[0.94] z-10 bg-slate-50 border border-slate-200 shadow-lg opacity-95 hover:opacity-100 hover:-translate-y-1 cursor-pointer'
                : 'left-1/2 -translate-x-[24%] md:translate-x-[48%] translate-y-4 rotate-6 md:rotate-3 scale-[0.88] md:scale-[0.94] z-10 bg-slate-50 border border-slate-200 shadow-lg opacity-95 hover:opacity-100 hover:-translate-y-1 cursor-pointer';

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-pressed={isCenter}
                aria-label={`Focus ${item.title}`}
                onClick={() => setActiveIdx(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIdx(idx);
                  }
                }}
                className={`absolute top-2 w-[265px] sm:w-[310px] h-[325px] sm:h-[345px] rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ease-out text-left ${positionClasses}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isCenter
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-slate-200/70 text-slate-600'
                      }`}
                    >
                      {item.step}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        isCenter ? 'bg-slate-950 text-white' : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="text-[11px] font-mono font-bold text-emerald-700 mb-1">
                    {item.metric}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <ul className="space-y-2 pt-3 border-t border-slate-100">
                  {item.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Clean Deck Switcher Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
          {pillars.map((item, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-3.5 py-2 min-h-[36px] rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
