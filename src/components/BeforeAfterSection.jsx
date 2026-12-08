import React, { useState, useRef } from 'react';
import { Check, ChevronLeft, ChevronRight, Lock, Smartphone, X, Zap } from 'lucide-react';

const pillars = [
  {
    id: 'speed',
    shortLabel: 'Speed',
    step: '01 • Mobile Speed',
    icon: Zap,
    metric: '≈0.5 MB Payload',
    title: 'Zero Plugin Bloat',
    summary: 'Hand-coded static edge pages open reliably over 4G/5G without waiting on bloated page builders.',
    oldWayLabel: 'WordPress Theme',
    oldWayPoints: ['4–6 MB bloated page payload', 'Sluggish scripts stall mobile buyers'],
    newWayLabel: 'Merqurie Custom Edge',
    newWayPoints: ['Lean ≈0.5 MB speed-budgeted build', 'Clean static delivery with zero plugins'],
    // Rich emerald-mint editorial gradient + subtle decorative glow
    cardSurface:
      'bg-gradient-to-br from-emerald-950 via-[#091C16] to-slate-950 text-white border-emerald-500/35 shadow-[0_24px_60px_-15px_rgba(5,150,105,0.28)]',
    orbColor: 'bg-emerald-400/25',
    orbSecondary: 'bg-teal-300/15',
    badgeClass: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/30',
    pillActive: 'bg-emerald-700 text-white shadow-md shadow-emerald-600/25',
    accentText: 'text-emerald-300',
    newBoxClass: 'bg-emerald-500/15 border-emerald-400/35',
  },
  {
    id: 'leads',
    shortLabel: 'WhatsApp',
    step: '02 • Lead Funnel',
    icon: Smartphone,
    metric: '1-Tap Inquiry',
    title: 'WhatsApp-First Conversion',
    summary: 'Mobile visitors jump straight into your WhatsApp chat with their chosen service pre-filled.',
    oldWayLabel: 'Buried Contact Forms',
    oldWayPoints: ['8-field forms buyers abandon early', 'Delayed email follow-ups lose warm leads'],
    newWayLabel: '1-Tap WhatsApp Funnel',
    newWayPoints: ['Instant chat from every phone viewport', 'Service & product context pre-filled'],
    // Rich crimson-rose studio gradient + warm ember radial glow
    cardSurface:
      'bg-gradient-to-br from-[#230914] via-[#170A16] to-slate-950 text-white border-rose-500/35 shadow-[0_24px_60px_-15px_rgba(225,29,72,0.28)]',
    orbColor: 'bg-rose-500/25',
    orbSecondary: 'bg-amber-400/15',
    badgeClass: 'bg-rose-400/15 text-rose-200 border-rose-400/30',
    pillActive: 'bg-rose-600 text-white shadow-md shadow-rose-600/25',
    accentText: 'text-rose-300',
    newBoxClass: 'bg-rose-500/15 border-rose-400/35',
  },
  {
    id: 'edits',
    shortLabel: '10s Edits',
    step: '03 • Full Ownership',
    icon: Lock,
    metric: 'Zero Retainers',
    title: '10-Second Phone Edits',
    summary: 'Update headlines, prices, and announcements yourself on your phone without paying retainers.',
    oldWayLabel: 'Agency Lock-In',
    oldWayPoints: ['Monthly fees for simple wording swaps', 'Waiting days on developer tickets'],
    newWayLabel: 'Client Asset Sovereignty',
    newWayPoints: ['10-second self-serve phone editing', '100% GitHub code & domain ownership'],
    // Rich warm amber-slate editorial gradient + gold aura
    cardSurface:
      'bg-gradient-to-br from-[#1E1608] via-[#13121C] to-slate-950 text-white border-amber-400/35 shadow-[0_24px_60px_-15px_rgba(217,119,6,0.26)]',
    orbColor: 'bg-amber-400/25',
    orbSecondary: 'bg-rose-400/15',
    badgeClass: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
    pillActive: 'bg-amber-600 text-white shadow-md shadow-amber-600/25',
    accentText: 'text-amber-300',
    newBoxClass: 'bg-amber-400/15 border-amber-400/35',
  },
];

export default function BeforeAfterSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartRef = useRef(null);

  const prevCard = () => setActiveIdx((i) => (i + pillars.length - 1) % pillars.length);
  const nextCard = () => setActiveIdx((i) => (i + 1) % pillars.length);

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
      if (dx < 0) nextCard();
      else prevCard();
    }
  };

  const active = pillars[activeIdx];
  const Icon = active.icon;

  return (
    <section
      id="before-after"
      className="py-16 sm:py-22 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-white text-slate-900 border-t border-slate-200/80"
    >
      <div className="max-w-5xl mx-auto">
        {/* Clean Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 space-y-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-rose-600 block">
            WHY BUSINESSES SWITCH
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-tight">
            Built for Speed.{' '}
            <span className="text-rose-600">Engineered to Convert.</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Swipe or pick a pillar below to compare standard templates against custom engineering.
          </p>
        </div>

        {/* Distinct Swipeable Split Comparison Spotlight (Colorful Ambient Gradient + Grid Texture) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`relative rounded-3xl border p-6 sm:p-9 transition-all duration-500 overflow-hidden touch-pan-y select-none ${active.cardSurface}`}
        >
          {/* Subtle Architectural Ambient Glows & Dot Grid Pattern */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full blur-3xl transition-colors duration-500 ${active.orbColor}`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full blur-3xl transition-colors duration-500 ${active.orbSecondary}`}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Side: Pillar Identity */}
            <div className="lg:col-span-5 space-y-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-mono font-bold uppercase tracking-wider ${active.badgeClass}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{active.step}</span>
                </span>

                {/* Desktop & Mobile Quick Prev/Next Controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prevCard}
                    aria-label="Previous comparison pillar"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextCard}
                    aria-label="Next comparison pillar"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className={`text-xs font-mono font-bold uppercase tracking-wider ${active.accentText}`}>
                {active.metric}
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
                {active.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {active.summary}
              </p>
            </div>

            {/* Right Side: Compact Two-Column Old vs New Split Inside the Spotlight */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Typical Agency */}
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 sm:p-5 space-y-2.5 backdrop-blur-sm">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300">
                  <X className="w-3.5 h-3.5 text-rose-400 stroke-[2.5]" />
                  <span>{active.oldWayLabel}</span>
                </span>
                <ul className="space-y-2 text-xs text-slate-300">
                  {active.oldWayPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2 leading-snug">
                      <span className="text-rose-400 font-bold shrink-0">✕</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Merqurie Way */}
              <div className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 backdrop-blur-sm ${active.newBoxClass}`}>
                <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider ${active.accentText}`}>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>{active.newWayLabel}</span>
                </span>
                <ul className="space-y-2 text-xs text-white font-medium">
                  {active.newWayPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2 leading-snug">
                      <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 stroke-[3] ${active.accentText}`} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Single-Line Compact 1–2 Word Pills (Never wraps on mobile!) */}
        <div className="mt-5 max-w-md mx-auto grid grid-cols-3 gap-2">
          {pillars.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`py-2.5 px-2 min-h-[38px] rounded-full text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                  isActive
                    ? item.pillActive
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-950'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
