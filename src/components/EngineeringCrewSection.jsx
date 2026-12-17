import React, { useState, useRef, useEffect } from 'react';
import { Compass, Play, ShieldCheck, Smartphone, Sparkles, Zap } from 'lucide-react';

const CREW_CARDS = [
  {
    id: 'captain',
    title: 'Speed Engine',
    metric: '≈0.5 MB Load',
    actionText: 'Test Speed Fix',
    outcome: 'Cuts 8s slow load lag so 4G mobile buyers never bounce.',
    burstLabel: '8s Lag → ≈0.5 MB',
    icon: Zap,
    stageBg: 'bg-rose-50/70 border-rose-200/70',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    activeCardBorder: 'border-rose-400 shadow-md shadow-rose-100/80',
    pillActive: 'bg-rose-600 text-white border-rose-600',
  },
  {
    id: 'zoro',
    title: 'Clean Code',
    metric: '0 Plugins',
    actionText: 'Test Code Fix',
    outcome: 'Replaces 40 fragile plugins with custom code that never breaks.',
    burstLabel: '40 Plugins → 0 Bloat',
    icon: ShieldCheck,
    stageBg: 'bg-emerald-50/70 border-emerald-200/70',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activeCardBorder: 'border-emerald-400 shadow-md shadow-emerald-100/80',
    pillActive: 'bg-emerald-700 text-white border-emerald-700',
  },
  {
    id: 'nami',
    title: 'SEO & Leads',
    metric: '1-Tap Leads',
    actionText: 'Test Lead Fix',
    outcome: 'Structured Google Schema plus direct 1-tap WhatsApp routing.',
    burstLabel: 'Buried → Top Search',
    icon: Compass,
    stageBg: 'bg-sky-50/70 border-sky-200/70',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    activeCardBorder: 'border-sky-400 shadow-md shadow-sky-100/80',
    pillActive: 'bg-sky-700 text-white border-sky-700',
  },
  {
    id: 'sanji',
    title: 'Mobile & Admin',
    metric: '10s Edits',
    actionText: 'Test Admin Fix',
    outcome: 'Thumb-ready mobile UI with a 10-second self-serve phone editor.',
    burstLabel: 'Dev Wait → 10s Edit',
    icon: Smartphone,
    stageBg: 'bg-amber-50/70 border-amber-200/70',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    activeCardBorder: 'border-amber-400 shadow-md shadow-amber-100/80',
    pillActive: 'bg-amber-600 text-white border-amber-600',
  },
];

function CrewCharacterArt({ id, isActive }) {
  if (id === 'captain') {
    return (
      <svg viewBox="40 25 320 405" className="w-full h-full overflow-visible select-none" aria-hidden="true">
        <defs>
          <radialGradient id="cSkinLight" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFE7D1" />
            <stop offset="100%" stopColor="#E6A476" />
          </radialGradient>
          <radialGradient id="cHatLight" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#CA8A04" />
          </radialGradient>
          <linearGradient id="cVestLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>
        </defs>
        <g
          className="crew-char-group"
          style={{
            transform: isActive ? 'translateX(10px) rotate(2deg)' : 'none',
          }}
        >
          <ellipse cx="200" cy="112" rx="126" ry="29" fill="url(#cHatLight)" stroke="#A16207" strokeWidth="2" />
          <rect x="156" y="356" width="23" height="52" rx="11" fill="url(#cSkinLight)" />
          <rect x="221" y="356" width="23" height="52" rx="11" fill="url(#cSkinLight)" />
          <ellipse cx="166" cy="412" rx="22" ry="9" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <ellipse cx="234" cy="412" rx="22" ry="9" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <path d="M144 324 L256 324 L264 370 L208 370 L200 353 L192 370 L136 370 Z" fill="#2563EB" stroke="#1E40AF" strokeWidth="2" />
          <path d="M150 240 L250 240 L256 326 L144 326 Z" fill="url(#cSkinLight)" />
          <rect x="142" y="312" width="116" height="20" rx="10" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <path d="M148 238 L176 238 L168 316 L138 314 Z" fill="url(#cVestLight)" stroke="#9F1239" strokeWidth="2" />
          <path d="M252 238 L224 238 L232 316 L262 314 Z" fill="url(#cVestLight)" stroke="#9F1239" strokeWidth="2" />
          <path d="M148 260 Q98 272 68 292" stroke="url(#cSkinLight)" strokeWidth="22" strokeLinecap="round" fill="none" />
          <circle cx="60" cy="296" r="18" fill="url(#cSkinLight)" stroke="#C27849" strokeWidth="2" />
          <rect x="183" y="214" width="34" height="30" rx="12" fill="url(#cSkinLight)" />
          <ellipse cx="121" cy="164" rx="13" ry="18" fill="url(#cSkinLight)" stroke="#C27849" strokeWidth="2" />
          <ellipse cx="279" cy="164" rx="13" ry="18" fill="url(#cSkinLight)" stroke="#C27849" strokeWidth="2" />
          <rect x="124" y="92" width="152" height="134" rx="66" fill="url(#cSkinLight)" stroke="#C27849" strokeWidth="2" />
          <ellipse cx="150" cy="181" rx="15" ry="8" fill="#FB7185" opacity="0.45" />
          <ellipse cx="250" cy="181" rx="15" ry="8" fill="#FB7185" opacity="0.45" />
          <path d="M120 140 Q116 96 155 84 Q200 72 245 84 Q284 96 280 140 Q266 118 252 132 Q242 110 225 130 Q208 106 194 132 Q176 108 162 132 Q146 112 134 134 Z" fill="#1E293B" />
          <circle cx="166" cy="158" r="20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="166" cy="158" r="11" fill="#0F172A" />
          <circle cx="161" cy="153" r="4" fill="#FFFFFF" />
          <circle cx="234" cy="158" r="20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="234" cy="158" r="11" fill="#0F172A" />
          <circle cx="229" cy="153" r="4" fill="#FFFFFF" />
          <path d="M152 196 Q200 234 248 196 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <path d="M132 106 C134 42, 266 42, 268 106 Z" fill="url(#cHatLight)" stroke="#A16207" strokeWidth="2.5" />
          <path d="M133 94 Q200 110 267 94 L268 108 Q200 124 132 108 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="2" />
          <g
            className="transition-transform duration-300 ease-out"
            style={{
              transformOrigin: '252px 260px',
              transform: isActive ? 'translateX(22px) scaleX(1.55) scaleY(1.06)' : 'none',
            }}
          >
            <path d="M252 260 Q286 270 306 288" stroke="url(#cSkinLight)" strokeWidth="22" strokeLinecap="round" fill="none" />
            <rect x="304" y="276" width="34" height="32" rx="13" fill="#1E293B" stroke="#E11D48" strokeWidth="2.2" />
          </g>
        </g>
      </svg>
    );
  }

  if (id === 'zoro') {
    return (
      <svg viewBox="0 0 280 250" className="w-full h-full overflow-visible select-none" aria-hidden="true">
        <g
          className="crew-char-group"
          style={{
            transform: isActive ? 'translateX(12px) rotate(3deg)' : 'none',
          }}
        >
          <path d="M74 128 L152 128 L148 196 L78 196 Z" fill="#047857" stroke="#064E3B" strokeWidth="2" />
          <rect x="76" y="188" width="74" height="26" rx="6" fill="#16A34A" stroke="#052E16" strokeWidth="2" />
          <path d="M78 214 L148 214 L152 242 L74 242 Z" fill="#0F172A" />
          <rect x="103" y="110" width="20" height="22" rx="7" fill="#FED7AA" />
          <ellipse cx="113" cy="82" rx="31" ry="33" fill="#FED7AA" stroke="#7C2D12" strokeWidth="2" />
          <circle cx="78" cy="94" r="2.2" fill="#F59E0B" />
          <circle cx="80" cy="99" r="2.2" fill="#F59E0B" />
          <path d="M79 76 L73 54 L87 62 L94 40 L106 57 L115 38 L125 57 L137 42 L141 62 L152 55 L146 77 Q131 58 113 58 Q95 58 79 76 Z" fill="#15803D" stroke="#052E16" strokeWidth="1.8" />
          <ellipse cx="101" cy="82" rx="7" ry="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="101" cy="82" r="3.6" fill="#064E3B" />
          <ellipse cx="125" cy="82" rx="7" ry="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="125" cy="82" r="3.6" fill="#064E3B" />
          <g transform="translate(113, 101)">
            <rect x="-44" y="-4" width="32" height="8" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="1.5" />
            <ellipse cx="-11" cy="0" rx="3.5" ry="9" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
            <polygon points="-8,-3.5 96,-2 108,0 96,3.5 -8,3.5" fill="#E2E8F0" stroke="#059669" strokeWidth="1.4" />
          </g>
          <g
            className="transition-transform duration-300 ease-out"
            style={{
              transformOrigin: '130px 145px',
              transform: isActive ? 'rotate(28deg) translateX(14px)' : 'none',
            }}
          >
            <g transform="translate(86, 154) rotate(-38)">
              <rect x="-8" y="0" width="16" height="22" rx="7" fill="#FED7AA" stroke="#7C2D12" strokeWidth="1.6" />
              <ellipse cx="0" cy="-2" rx="10" ry="3.5" fill="#F59E0B" />
              <polygon points="-3.5,-4 3.5,-4 2.5,-96 0,-110 -3.5,-96" fill="#F1F5F9" stroke="#10B981" strokeWidth="1.5" />
            </g>
            <g transform="translate(148, 152) rotate(32)">
              <rect x="-8" y="0" width="16" height="22" rx="7" fill="#FED7AA" stroke="#7C2D12" strokeWidth="1.6" />
              <ellipse cx="0" cy="-2" rx="10" ry="3.5" fill="#F59E0B" />
              <polygon points="-3.5,-4 3.5,-4 2.5,-98 0,-112 -3.5,-98" fill="#F1F5F9" stroke="#10B981" strokeWidth="1.5" />
            </g>
          </g>
        </g>
      </svg>
    );
  }

  if (id === 'nami') {
    return (
      <svg viewBox="0 0 280 250" className="w-full h-full overflow-visible select-none" aria-hidden="true">
        <g
          className="crew-char-group"
          style={{
            transform: isActive ? 'translateY(-6px) rotate(-2deg)' : 'none',
          }}
        >
          <path d="M72 72 C58 118, 60 168, 74 196 Q114 206 154 196 C168 168, 170 118, 156 72 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
          <path d="M88 128 L140 128 L135 194 L93 194 Z" fill="#FED7AA" stroke="#9A3412" strokeWidth="1.8" />
          <path d="M86 130 L142 130 L139 164 L89 164 Z" fill="#0284C7" stroke="#075985" strokeWidth="2" />
          <line x1="88" y1="141" x2="140" y2="141" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="89" y1="153" x2="139" y2="153" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M88 192 L140 192 L146 242 L82 242 Z" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="87" y="191" width="54" height="10" rx="4" fill="#78350F" />
          <path d="M88 132 Q68 162 78 190" fill="none" stroke="#FED7AA" strokeWidth="12" strokeLinecap="round" />
          <circle cx="77" cy="183" r="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <rect x="105" y="110" width="18" height="20" rx="7" fill="#FED7AA" />
          <ellipse cx="114" cy="82" rx="31" ry="33" fill="#FED7AA" stroke="#9A3412" strokeWidth="2" />
          <path d="M82 78 Q92 52 114 50 Q138 52 146 78 Q134 62 122 68 Q114 58 104 68 Q92 62 82 78 Z" fill="#F97316" stroke="#9A3412" strokeWidth="1.6" />
          <ellipse cx="101" cy="82" rx="7.2" ry="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="102" cy="82" r="4" fill="#B45309" />
          <ellipse cx="127" cy="82" rx="7.2" ry="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="126" cy="82" r="4" fill="#B45309" />
          <path d="M104 99 Q114 107 124 99" fill="none" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
          <g
            className="transition-transform duration-300 ease-out"
            style={{
              transformOrigin: '145px 145px',
              transform: isActive ? 'rotate(-28deg) translateY(-12px)' : 'none',
            }}
          >
            <path d="M140 134 Q162 148 168 132" fill="none" stroke="#FED7AA" strokeWidth="12" strokeLinecap="round" />
            <g transform="translate(168, 128) rotate(24)">
              <rect x="-4" y="-82" width="8" height="164" rx="4" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.4" />
              <circle cx="0" cy="-84" r="9" fill="#38BDF8" stroke="#F59E0B" strokeWidth="2.2" />
              <circle cx="0" cy="84" r="9" fill="#38BDF8" stroke="#F59E0B" strokeWidth="2.2" />
            </g>
          </g>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 250" className="w-full h-full overflow-visible select-none" aria-hidden="true">
      <g
        className="crew-char-group"
        style={{
          transform: isActive ? 'translateX(8px) translateY(-4px)' : 'none',
        }}
      >
        <path d="M96 195 L90 238 L114 238 L110 195 Z" fill="#0F172A" />
        <path d="M84 236 L118 236 L120 244 L80 244 Z" fill="#020617" />
        <path d="M76 128 L146 128 L142 202 L78 202 Z" fill="#0F172A" stroke="#020617" strokeWidth="2" />
        <polygon points="96,128 124,128 110,162" fill="#38BDF8" />
        <polygon points="108,130 114,130 116,154 110,162 106,154" fill="#020617" />
        <circle cx="98" cy="172" r="2.6" fill="#FACC15" />
        <circle cx="122" cy="172" r="2.6" fill="#FACC15" />
        <path d="M76 130 L64 172 L82 198 L88 192 L76 170 L86 134 Z" fill="#1E293B" />
        <path d="M146 130 L158 172 L140 198 L134 192 L146 170 L136 134 Z" fill="#1E293B" />
        <rect x="102" y="110" width="18" height="20" rx="7" fill="#FED7AA" />
        <ellipse cx="111" cy="82" rx="30" ry="33" fill="#FED7AA" stroke="#9A3412" strokeWidth="2" />
        <ellipse cx="124" cy="83" rx="6.5" ry="7" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="125" cy="83" r="3.4" fill="#0284C7" />
        <path d="M117 72 Q125 68 132 73" fill="none" stroke="#A16207" strokeWidth="2" strokeLinecap="round" />
        <path d="M79 82 C76 52, 102 42, 132 50 C146 54, 148 74, 142 82 C134 64, 122 62, 112 68 C106 82, 100 94, 84 98 C79 94, 79 88, 79 82 Z" fill="#FACC15" stroke="#A16207" strokeWidth="1.8" />
        <path d="M102 100 Q114 105 125 98" fill="none" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
        <g
          className="transition-transform duration-300 ease-out"
          style={{
            transformOrigin: '125px 190px',
            transform: isActive ? 'rotate(-16deg) scale(1.12)' : 'none',
          }}
        >
          <path d="M124 192 L168 168 L216 138 L226 150 L176 182 L134 204 Z" fill="#0F172A" />
          <path d="M212 144 L218 156 L226 154 L248 132 Q256 124 252 118 L234 126 Z" fill="#090D16" stroke="#F59E0B" strokeWidth="1.8" />
          <ellipse cx="250" cy="120" rx="8" ry="4" fill="#FBBF24" transform="rotate(-32 250 120)" />
        </g>
      </g>
    </svg>
  );
}

export default function EngineeringCrewSection() {
  const [activeId, setActiveId] = useState(null);
  const [playingAll, setPlayingAll] = useState(false);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const triggerCard = (id) => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    setPlayingAll(false);
    setActiveId((prev) => (prev === id ? null : id));
  };

  const playSequence = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    setPlayingAll(true);

    CREW_CARDS.forEach((card, idx) => {
      const t = setTimeout(() => {
        setActiveId(card.id);
      }, idx * 450);
      timersRef.current.push(t);
    });

    const resetTimer = setTimeout(() => {
      setPlayingAll(false);
    }, CREW_CARDS.length * 450 + 600);
    timersRef.current.push(resetTimer);
  };

  return (
    <section
      id="engineering-pillars"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] text-slate-900 border-t border-slate-200/80"
    >
      <div className="max-w-6xl mx-auto">
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-2xl space-y-2 text-left">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-rose-600">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>THE 4-SPECIALIST ARCHITECTURE</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-slate-950 leading-tight">
              Four Disciplines Inside{' '}
              <span className="text-rose-600">Every Website.</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tap any character card to trigger their move and inspect the bottleneck they eliminate.
            </p>
          </div>

          <button
            type="button"
            onClick={playSequence}
            className="self-start md:self-auto px-4 py-2.5 min-h-[40px] rounded-full bg-white hover:bg-slate-900 hover:text-white text-slate-900 border border-slate-200 shadow-2xs text-xs font-mono font-bold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{playingAll ? 'Playing Moves...' : 'Preview All 4 Moves'}</span>
          </button>
        </div>

        {/* Compact 4-Card Studio Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CREW_CARDS.map((card) => {
            const Icon = card.icon;
            const isActive = activeId === card.id;

            return (
              <article
                key={card.id}
                className={`rounded-2xl bg-white border p-4 flex flex-col justify-between transition-all duration-300 ${
                  isActive ? card.activeCardBorder : 'border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                {/* Compact Character Stage (First visual child) */}
                <div
                  className={`relative h-[132px] w-full rounded-xl border ${card.stageBg} flex items-center justify-center overflow-hidden mb-3.5`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-30"
                    style={{
                      backgroundImage: 'radial-gradient(rgba(15,23,42,0.14) 1px, transparent 1px)',
                      backgroundSize: '14px 14px',
                    }}
                  />

                  {/* Subtle Move Callout Chip */}
                  <span
                    className={`absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? 'opacity-100 translate-y-0 bg-slate-950 text-white border-slate-950'
                        : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    {card.burstLabel}
                  </span>

                  <div className="relative z-[2] w-[124px] h-[120px] flex items-center justify-center">
                    <CrewCharacterArt id={card.id} isActive={isActive} />
                  </div>
                </div>

                {/* Card Copy */}
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-950 whitespace-nowrap">
                      {card.title}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold whitespace-nowrap ${card.badgeClass}`}
                    >
                      <Icon className="w-3 h-3 shrink-0" />
                      <span>{card.metric}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {card.outcome}
                  </p>
                </div>

                {/* Interactive Action Button */}
                <footer className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => triggerCard(card.id)}
                    className={`w-full py-2 px-3 min-h-[36px] rounded-xl text-xs font-mono font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      isActive
                        ? card.pillActive
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{isActive ? card.burstLabel : card.actionText}</span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </div>

      <style>{`
        .crew-char-group {
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes crewSubtleFloat {
            0%, 100% { translate: 0 0; }
            50% { translate: 0 -4px; }
          }
          .crew-char-group {
            animation: crewSubtleFloat 4s ease-in-out infinite;
          }
        }
      `}</style>
    </section>
  );
}
