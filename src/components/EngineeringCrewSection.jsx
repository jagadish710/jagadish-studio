import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Bug,
  Clock,
  Compass,
  Flame,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';

/* =========================================================================
   1. WEB AUDIO SYNTHESIZER (Zero External Audio Files — Procedural Foley SFX)
   ========================================================================= */
class FoleySynthesizer {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playRubberPunch(tier = 1) {
    if (!this.enabled) return;
    const ctx = this.init();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(520 + tier * 90, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.28);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(120 + tier * 20, now + 0.08);
    osc2.frequency.exponentialRampToValueAtTime(32, now + 0.26);
    gain2.gain.setValueAtTime(0.32, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.3);
  }

  playKatana(tier = 1) {
    if (!this.enabled) return;
    const ctx = this.init();
    if (!ctx) return;
    const now = ctx.currentTime;

    const len = ctx.sampleRate * 0.18;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(5200, now + 0.15);
    filter.Q.value = 3;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    [980, 1420, 2100 + tier * 180].forEach((freq, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + 0.03 * idx);
      g.gain.setValueAtTime(0.11, now + 0.03 * idx);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3 + 0.03 * idx);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + 0.03 * idx);
      o.stop(now + 0.34 + 0.03 * idx);
    });
  }

  playThunder(tier = 1) {
    if (!this.enabled) return;
    const ctx = this.init();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(640 + tier * 90, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.2);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);

    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(1600, now + 0.05);
    o2.frequency.setValueAtTime(2200, now + 0.11);
    g2.gain.setValueAtTime(0.14, now + 0.05);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    o2.connect(g2);
    g2.connect(ctx.destination);
    o2.start(now + 0.05);
    o2.stop(now + 0.3);
  }

  playFireKick(tier = 1) {
    if (!this.enabled) return;
    const ctx = this.init();
    if (!ctx) return;
    const now = ctx.currentTime;

    const len = ctx.sampleRate * 0.26;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.11));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(1500 + tier * 240, now + 0.1);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.24);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    const sub = ctx.createOscillator();
    const sGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(130, now + 0.04);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.24);
    sGain.gain.setValueAtTime(0.32, now + 0.04);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    sub.connect(sGain);
    sGain.connect(ctx.destination);
    sub.start(now + 0.04);
    sub.stop(now + 0.28);
  }

  playUnisonFanfare() {
    if (!this.enabled) return;
    const ctx = this.init();
    if (!ctx) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25].forEach((freq, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + idx * 0.08);
      g.gain.setValueAtTime(0.16, now + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.26);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + idx * 0.08);
      o.stop(now + idx * 0.08 + 0.28);
    });
  }
}

const CREW_TIERS = {
  captain: [
    { label: 'LVL 1 • FAST LOAD', msg: '8.2s LAG → ≈0.5 MB SPEED!' },
    { label: 'LVL 2 • GLOBAL CDN', msg: '300+ EDGE NODES • ZERO WAIT!' },
    { label: 'MAX • ZERO BLOAT', msg: 'LIGHTHOUSE-AUDITED LAUNCH!' },
  ],
  zoro: [
    { label: 'LVL 1 • NO PLUGINS', msg: '40 BLOATED PLUGINS CUT!' },
    { label: 'LVL 2 • HARDENED', msg: 'ZERO PHP / UPDATE CRASHES!' },
    { label: 'MAX • CLEAN CODE', msg: '100% STATIC EDGE SECURITY!' },
  ],
  nami: [
    { label: 'LVL 1 • GOOGLE SEO', msg: 'SCHEMA.ORG + CLEAN URLS!' },
    { label: 'LVL 2 • 1-TAP LEAD', msg: 'INSTANT WHATSAPP ROUTING!' },
    { label: 'MAX • MORE QUOTES', msg: 'PRE-FILLED BUYER INQUIRIES!' },
  ],
  sanji: [
    { label: 'LVL 1 • THUMB-FIT', msg: 'BUILT FOR 1-HAND MOBILE!' },
    { label: 'LVL 2 • CRISP UX', msg: 'ZERO PINCH-ZOOM LAYOUTS!' },
    { label: 'MAX • 10s EDITOR', msg: 'EDIT TEXT & PRICES IN 10s!' },
  ],
};

const CREW_CARDS = [
  {
    id: 'captain',
    title: 'Speed Engine',
    metric: '≈0.5 MB',
    actionText: 'Tap to Smash Slowness',
    desc: 'Replaces heavy 8s builders with lean ≈0.5 MB builds so 4G buyers stay.',
    tagText: 'SPEED',
    tagIcon: Zap,
    monolithIcon: Clock,
    monolithTitle: '8.2s Slow Load',
    monolithSub: 'Buyers Leave',
    monolithClass: 'crew-target-smashed',
    cardSurface:
      'bg-gradient-to-br from-[#2B0A1A] via-[#170C1D] to-slate-950 border-rose-500/40 hover:border-rose-400/75 shadow-[0_20px_50px_-14px_rgba(225,29,72,0.3)]',
    orbClass: 'bg-rose-500/25',
    topBarClass: 'from-rose-400 via-pink-500 to-amber-400',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
    metricText: 'text-amber-300',
    btnClass: 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/35 text-white',
    btnActiveClass: 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 border-transparent',
    stageFloorTint: 'from-rose-500/15',
  },
  {
    id: 'zoro',
    title: 'Clean Security',
    metric: '0 Plugins',
    actionText: 'Tap to Cut Plugins',
    desc: 'Eliminates 40 fragile WordPress plugins that break and require monthly fees.',
    tagText: 'SECURITY',
    tagIcon: ShieldCheck,
    monolithIcon: Bug,
    monolithTitle: '40 Bloated Plugins',
    monolithSub: 'Crash & Risk',
    monolithClass: 'crew-target-sliced',
    cardSurface:
      'bg-gradient-to-br from-[#06261D] via-[#0B1B1B] to-slate-950 border-emerald-500/40 hover:border-emerald-400/75 shadow-[0_20px_50px_-14px_rgba(5,150,105,0.3)]',
    orbClass: 'bg-emerald-400/25',
    topBarClass: 'from-emerald-400 via-teal-400 to-cyan-400',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
    metricText: 'text-emerald-300',
    btnClass: 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-400/35 text-white',
    btnActiveClass: 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 border-transparent',
    stageFloorTint: 'from-emerald-500/15',
  },
  {
    id: 'nami',
    title: 'SEO & Leads',
    metric: '1-Tap Lead',
    actionText: 'Tap to Route Leads',
    desc: 'Combines structured Google Schema & clean URLs with 1-tap WhatsApp leads.',
    tagText: 'SEO & LEADS',
    tagIcon: Compass,
    monolithIcon: Search,
    monolithTitle: 'Buried on Page 5',
    monolithSub: 'Zero Enquiries',
    monolithClass: 'crew-target-zapped',
    cardSurface:
      'bg-gradient-to-br from-[#091C32] via-[#0E1629] to-slate-950 border-sky-500/40 hover:border-sky-400/75 shadow-[0_20px_50px_-14px_rgba(14,165,233,0.3)]',
    orbClass: 'bg-sky-400/25',
    topBarClass: 'from-sky-400 via-cyan-400 to-indigo-400',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
    metricText: 'text-sky-300',
    btnClass: 'bg-sky-500/15 hover:bg-sky-500/25 border-sky-400/35 text-white',
    btnActiveClass: 'bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 border-transparent',
    stageFloorTint: 'from-sky-500/15',
  },
  {
    id: 'sanji',
    title: 'Mobile & Admin',
    metric: '10s Edits',
    actionText: 'Tap to Edit Fast',
    desc: 'Thumb-friendly mobile UI plus a 10-second phone editor for text & prices.',
    tagText: '10s ADMIN',
    tagIcon: Flame,
    monolithIcon: Smartphone,
    monolithTitle: 'Clunky Mobile UI',
    monolithSub: 'Wait Days to Edit',
    monolithClass: 'crew-target-punted',
    cardSurface:
      'bg-gradient-to-br from-[#261807] via-[#19121B] to-slate-950 border-amber-500/40 hover:border-amber-400/75 shadow-[0_20px_50px_-14px_rgba(245,158,11,0.28)]',
    orbClass: 'bg-amber-400/25',
    topBarClass: 'from-amber-400 via-orange-400 to-rose-400',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    metricText: 'text-amber-300',
    btnClass: 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/35 text-white',
    btnActiveClass: 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 border-transparent',
    stageFloorTint: 'from-amber-500/15',
  },
];

function CrewCharacterArt({ id, isAttacking }) {
  if (id === 'captain') {
    return (
      <svg viewBox="40 25 320 405" className="w-full h-full overflow-visible select-none pointer-events-none" aria-hidden="true">
        <defs>
          <radialGradient id="cSkinDark" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFE7D1" />
            <stop offset="100%" stopColor="#D48859" />
          </radialGradient>
          <radialGradient id="cHatDark" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#CA8A04" />
          </radialGradient>
          <linearGradient id="cVestDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="45%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>
        </defs>
        <g className={`crew-char-group ${isAttacking ? 'translate-x-2 rotate-1' : 'crew-idle-float'}`}>
          <ellipse cx="200" cy="112" rx="126" ry="29" fill="url(#cHatDark)" stroke="#A16207" strokeWidth="2" />
          <rect x="156" y="356" width="23" height="52" rx="11" fill="url(#cSkinDark)" />
          <rect x="221" y="356" width="23" height="52" rx="11" fill="url(#cSkinDark)" />
          <ellipse cx="166" cy="412" rx="22" ry="9" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <ellipse cx="234" cy="412" rx="22" ry="9" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <path d="M144 324 L256 324 L264 370 L208 370 L200 353 L192 370 L136 370 Z" fill="#2563EB" stroke="#1E40AF" strokeWidth="2" />
          <path d="M150 240 L250 240 L256 326 L144 326 Z" fill="url(#cSkinDark)" />
          <rect x="142" y="312" width="116" height="20" rx="10" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <path d="M148 238 L176 238 L168 316 L138 314 Z" fill="url(#cVestDark)" stroke="#9F1239" strokeWidth="2" />
          <path d="M252 238 L224 238 L232 316 L262 314 Z" fill="url(#cVestDark)" stroke="#9F1239" strokeWidth="2" />
          <path d="M148 260 Q98 272 68 292" stroke="url(#cSkinDark)" strokeWidth="22" strokeLinecap="round" fill="none" />
          <circle cx="60" cy="296" r="18" fill="url(#cSkinDark)" stroke="#C27849" strokeWidth="2" />
          <rect x="183" y="214" width="34" height="30" rx="12" fill="url(#cSkinDark)" />
          <ellipse cx="121" cy="164" rx="13" ry="18" fill="url(#cSkinDark)" stroke="#C27849" strokeWidth="2" />
          <ellipse cx="279" cy="164" rx="13" ry="18" fill="url(#cSkinDark)" stroke="#C27849" strokeWidth="2" />
          <rect x="124" y="92" width="152" height="134" rx="66" fill="url(#cSkinDark)" stroke="#C27849" strokeWidth="2" />
          <ellipse cx="150" cy="181" rx="15" ry="8" fill="#FB7185" opacity="0.5" />
          <ellipse cx="250" cy="181" rx="15" ry="8" fill="#FB7185" opacity="0.5" />
          <path d="M120 140 Q116 96 155 84 Q200 72 245 84 Q284 96 280 140 Q266 118 252 132 Q242 110 225 130 Q208 106 194 132 Q176 108 162 132 Q146 112 134 134 Z" fill="#1E293B" />
          <circle cx="166" cy="158" r="20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="166" cy="158" r="11" fill="#0F172A" />
          <circle cx="161" cy="153" r="4" fill="#FFFFFF" />
          <circle cx="234" cy="158" r="20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="234" cy="158" r="11" fill="#0F172A" />
          <circle cx="229" cy="153" r="4" fill="#FFFFFF" />
          <path d="M152 196 Q200 234 248 196 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <path d="M132 106 C134 42, 266 42, 268 106 Z" fill="url(#cHatDark)" stroke="#A16207" strokeWidth="2.5" />
          <path d="M133 94 Q200 110 267 94 L268 108 Q200 124 132 108 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" />
          <g
            className="transition-transform duration-200"
            style={{
              transformOrigin: '252px 260px',
              transform: isAttacking ? 'translateX(30px) scaleX(1.9) scaleY(1.08)' : 'none',
            }}
          >
            <path d="M252 260 Q286 270 306 288" stroke="url(#cSkinDark)" strokeWidth="22" strokeLinecap="round" fill="none" />
            <rect x="304" y="276" width="35" height="33" rx="13" fill="#312E81" stroke="#F43F5E" strokeWidth="2.2" />
          </g>
        </g>
      </svg>
    );
  }

  if (id === 'zoro') {
    return (
      <svg viewBox="0 0 280 250" className="w-full h-full overflow-visible select-none pointer-events-none" aria-hidden="true">
        <g className={`crew-char-group ${isAttacking ? 'translate-x-5 rotate-3 scale-105' : 'crew-idle-float'}`}>
          <path d="M74 128 L152 128 L148 196 L78 196 Z" fill="#059669" stroke="#064E3B" strokeWidth="2" />
          <rect x="76" y="188" width="74" height="26" rx="6" fill="#16A34A" stroke="#052E16" strokeWidth="2" />
          <path d="M78 214 L148 214 L152 242 L74 242 Z" fill="#0F172A" />
          <rect x="103" y="110" width="20" height="22" rx="7" fill="#FED7AA" />
          <ellipse cx="113" cy="82" rx="31" ry="33" fill="#FED7AA" stroke="#7C2D12" strokeWidth="2" />
          <circle cx="78" cy="94" r="2.2" fill="#FFD700" />
          <circle cx="80" cy="99" r="2.2" fill="#FFD700" />
          <path d="M79 76 L73 54 L87 62 L94 40 L106 57 L115 38 L125 57 L137 42 L141 62 L152 55 L146 77 Q131 58 113 58 Q95 58 79 76 Z" fill="#15803D" stroke="#052E16" strokeWidth="1.8" />
          <ellipse cx="101" cy="82" rx="7" ry="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="101" cy="82" r="3.6" fill="#064E3B" />
          <ellipse cx="125" cy="82" rx="7" ry="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="125" cy="82" r="3.6" fill="#064E3B" />
          <g transform="translate(113, 101)">
            <rect x="-44" y="-4" width="32" height="8" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="1.5" />
            <ellipse cx="-11" cy="0" rx="3.5" ry="9" fill="#FFD700" stroke="#854D0E" strokeWidth="1.2" />
            <polygon points="-8,-3.5 96,-2 108,0 96,3.5 -8,3.5" fill="#E2E8F0" stroke="#34D399" strokeWidth="1.4" />
          </g>
          <g
            className="transition-transform duration-200"
            style={{
              transformOrigin: '130px 145px',
              transform: isAttacking ? 'rotate(34deg) translateX(20px)' : 'none',
            }}
          >
            <g transform="translate(86, 154) rotate(-38)">
              <rect x="-8" y="0" width="16" height="22" rx="7" fill="#FED7AA" stroke="#7C2D12" strokeWidth="1.6" />
              <ellipse cx="0" cy="-2" rx="10" ry="3.5" fill="#FFD700" />
              <polygon points="-3.5,-4 3.5,-4 2.5,-96 0,-110 -3.5,-96" fill="#F8FAFC" stroke="#34D399" strokeWidth="1.5" />
            </g>
            <g transform="translate(148, 152) rotate(32)">
              <rect x="-8" y="0" width="16" height="22" rx="7" fill="#FED7AA" stroke="#7C2D12" strokeWidth="1.6" />
              <ellipse cx="0" cy="-2" rx="10" ry="3.5" fill="#FFD700" />
              <polygon points="-3.5,-4 3.5,-4 2.5,-98 0,-112 -3.5,-98" fill="#F8FAFC" stroke="#34D399" strokeWidth="1.5" />
            </g>
          </g>
        </g>
      </svg>
    );
  }

  if (id === 'nami') {
    return (
      <svg viewBox="0 0 280 250" className="w-full h-full overflow-visible select-none pointer-events-none" aria-hidden="true">
        <g className={`crew-char-group ${isAttacking ? '-translate-y-2 -rotate-2 scale-105' : 'crew-idle-float'}`}>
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
            className="transition-transform duration-200"
            style={{
              transformOrigin: '145px 145px',
              transform: isAttacking ? 'rotate(-34deg) translateY(-14px)' : 'none',
            }}
          >
            <path d="M140 134 Q162 148 168 132" fill="none" stroke="#FED7AA" strokeWidth="12" strokeLinecap="round" />
            <g transform="translate(168, 128) rotate(24)">
              <rect x="-4" y="-82" width="8" height="164" rx="4" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.4" />
              <circle cx="0" cy="-84" r="9" fill="#38BDF8" stroke="#FFD700" strokeWidth="2.2" />
              <circle cx="0" cy="84" r="9" fill="#38BDF8" stroke="#FFD700" strokeWidth="2.2" />
            </g>
          </g>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 250" className="w-full h-full overflow-visible select-none pointer-events-none" aria-hidden="true">
      <g className={`crew-char-group ${isAttacking ? 'translate-x-5 -translate-y-2 scale-105' : 'crew-idle-float'}`}>
        <path d="M96 195 L90 238 L114 238 L110 195 Z" fill="#0F172A" />
        <path d="M84 236 L118 236 L120 244 L80 244 Z" fill="#020617" />
        <path d="M76 128 L146 128 L142 202 L78 202 Z" fill="#0F172A" stroke="#334155" strokeWidth="1.8" />
        <polygon points="96,128 124,128 110,162" fill="#38BDF8" />
        <polygon points="108,130 114,130 116,154 110,162 106,154" fill="#020617" />
        <circle cx="98" cy="172" r="2.6" fill="#FDE047" />
        <circle cx="122" cy="172" r="2.6" fill="#FDE047" />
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
          className="transition-transform duration-200"
          style={{
            transformOrigin: '125px 190px',
            transform: isAttacking ? 'rotate(-18deg) scale(1.14)' : 'none',
          }}
        >
          <path d="M124 192 L168 168 L216 138 L226 150 L176 182 L134 204 Z" fill="#0F172A" />
          <path d="M212 144 L218 156 L226 154 L248 132 Q256 124 252 118 L234 126 Z" fill="#090D16" stroke="#FEF08A" strokeWidth="1.8" />
          <ellipse cx="250" cy="120" rx="9" ry="4.5" fill="#FEF08A" transform="rotate(-32 250 120)" />
        </g>
      </g>
    </svg>
  );
}

export default function EngineeringCrewSection() {
  const [hitCounts, setHitCounts] = useState({ captain: 0, zoro: 0, nami: 0, sanji: 0 });
  const [activeAttacks, setActiveAttacks] = useState({ captain: false, zoro: false, nami: false, sanji: false });
  const [totalCombo, setTotalCombo] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const foleyRef = useRef(null);
  const attackTimersRef = useRef({});
  const sequenceTimersRef = useRef([]);
  const canvasRefs = {
    captain: useRef(null),
    zoro: useRef(null),
    nami: useRef(null),
    sanji: useRef(null),
  };
  const vfxSystemsRef = useRef({});
  const rafRef = useRef(null);

  useEffect(() => {
    foleyRef.current = new FoleySynthesizer();
    return () => {
      Object.values(attackTimersRef.current).forEach((t) => clearTimeout(t));
      sequenceTimersRef.current.forEach((t) => clearTimeout(t));
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const ensureLoopRunning = useCallback(() => {
    if (rafRef.current) return;
    const step = () => {
      let hasWork = false;
      Object.values(vfxSystemsRef.current).forEach((sys) => {
        if (sys.render()) hasWork = true;
      });
      if (hasWork) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const systems = {};
    ['captain', 'zoro', 'nami', 'sanji'].forEach((hero) => {
      const canvas = canvasRefs[hero].current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      systems[hero] = {
        particles: [],
        rings: [],
        slashes: [],
        bolts: [],
        width: 300,
        height: 175,
        resize() {
          const rect = canvas.parentElement?.getBoundingClientRect();
          if (!rect || !rect.width || !rect.height) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          this.width = rect.width;
          this.height = rect.height;
          canvas.width = Math.round(rect.width * dpr);
          canvas.height = Math.round(rect.height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        },
        spawn(tier) {
          this.resize();
          const ix = this.width * 0.76;
          const iy = this.height * 0.52;
          if (hero === 'captain') {
            for (let r = 0; r < tier + 1; r++) {
              this.rings.push({ x: ix, y: iy, radius: 10 + r * 8, maxRadius: 48 + tier * 12, alpha: 0.9, color: r % 2 === 0 ? '#FB7185' : '#FDE047' });
            }
            for (let i = 0; i < 12; i++) {
              const a = (Math.PI * 2 * i) / 12;
              const spd = 2.5 + Math.random() * 3.5;
              this.particles.push({ x: ix, y: iy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, size: 2.5 + Math.random() * 2.5, alpha: 1, decay: 0.04, color: i % 2 === 0 ? '#F43F5E' : '#FDE047' });
            }
          } else if (hero === 'zoro') {
            this.slashes.push({ x1: ix - 44, y1: iy - 34, x2: ix + 34, y2: iy + 32, alpha: 1, width: 4.5, color: '#34D399' });
            if (tier >= 2) this.slashes.push({ x1: ix + 32, y1: iy - 36, x2: ix - 38, y2: iy + 30, alpha: 1, width: 3.5, color: '#FFFFFF' });
            for (let i = 0; i < 10; i++) {
              this.particles.push({ x: ix, y: iy, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2.2, alpha: 1, decay: 0.045, color: '#6EE7B7' });
            }
          } else if (hero === 'nami') {
            const pts = [{ x: this.width * 0.44, y: this.height * 0.28 }];
            for (let s = 1; s < 5; s++) {
              pts.push({ x: this.width * (0.44 + (s / 5) * 0.34) + (Math.random() - 0.5) * 14, y: this.height * (0.28 + (s / 5) * 0.28) + (Math.random() - 0.5) * 18 });
            }
            pts.push({ x: ix, y: iy });
            this.bolts.push({ pts, alpha: 1 });
            for (let i = 0; i < 10; i++) {
              this.particles.push({ x: ix, y: iy, vx: (Math.random() - 0.5) * 5.5, vy: (Math.random() - 0.5) * 5.5, size: 2.4, alpha: 1, decay: 0.04, color: i % 2 === 0 ? '#38BDF8' : '#FDE047' });
            }
          } else {
            for (let i = 0; i < 16; i++) {
              this.particles.push({ x: ix - 16 + Math.random() * 20, y: iy + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.2) * 4.5, vy: -1.5 - Math.random() * 3.5, size: 3 + Math.random() * 3.5, alpha: 1, decay: 0.04, color: ['#FDE047', '#FB923C', '#F43F5E'][i % 3] });
            }
          }
        },
        render() {
          ctx.clearRect(0, 0, this.width, this.height);
          for (let i = this.rings.length - 1; i >= 0; i--) {
            const r = this.rings[i];
            r.radius += (r.maxRadius - r.radius) * 0.22;
            r.alpha -= 0.045;
            if (r.alpha <= 0) { this.rings.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = r.alpha;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.strokeStyle = r.color;
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.restore();
          }
          for (let i = this.slashes.length - 1; i >= 0; i--) {
            const s = this.slashes[i];
            s.alpha -= 0.055;
            if (s.alpha <= 0) { this.slashes.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = s.alpha;
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.width;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(s.x1, s.y1);
            ctx.lineTo(s.x2, s.y2);
            ctx.stroke();
            ctx.restore();
          }
          for (let i = this.bolts.length - 1; i >= 0; i--) {
            const b = this.bolts[i];
            b.alpha -= 0.065;
            if (b.alpha <= 0) { this.bolts.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = b.alpha;
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            b.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
            ctx.restore();
          }
          for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            if (p.alpha <= 0) { this.particles.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          return this.rings.length > 0 || this.slashes.length > 0 || this.bolts.length > 0 || this.particles.length > 0;
        },
      };
      systems[hero].resize();
    });
    vfxSystemsRef.current = systems;
  }, []);

  const getTierIdx = (hits) => (hits >= 6 ? 2 : hits >= 3 ? 1 : 0);

  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (foleyRef.current) foleyRef.current.enabled = !next;
  };

  const triggerAttack = useCallback((hero) => {
    setHitCounts((prev) => {
      const nextHits = prev[hero] + 1;
      const tier = getTierIdx(nextHits) + 1;
      if (foleyRef.current) {
        if (hero === 'captain') foleyRef.current.playRubberPunch(tier);
        if (hero === 'zoro') foleyRef.current.playKatana(tier);
        if (hero === 'nami') foleyRef.current.playThunder(tier);
        if (hero === 'sanji') foleyRef.current.playFireKick(tier);
      }
      if (vfxSystemsRef.current[hero]) {
        vfxSystemsRef.current[hero].spawn(tier);
        ensureLoopRunning();
      }
      return { ...prev, [hero]: nextHits };
    });

    setTotalCombo((prev) => prev + 1);
    setActiveAttacks((prev) => ({ ...prev, [hero]: true }));
    clearTimeout(attackTimersRef.current[hero]);
    attackTimersRef.current[hero] = setTimeout(() => {
      setActiveAttacks((prev) => ({ ...prev, [hero]: false }));
    }, 680);
  }, [ensureLoopRunning]);

  const triggerUnison = () => {
    sequenceTimersRef.current.forEach((t) => clearTimeout(t));
    sequenceTimersRef.current = [];
    if (foleyRef.current) foleyRef.current.playUnisonFanfare();
    ['captain', 'zoro', 'nami', 'sanji'].forEach((hero, idx) => {
      const t = setTimeout(() => triggerAttack(hero), idx * 170);
      sequenceTimersRef.current.push(t);
    });
  };

  return (
    <section
      id="engineering-pillars"
      className="py-16 sm:py-22 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] text-slate-900 border-t border-slate-200/80"
    >
      <div className="max-w-6xl mx-auto">
        {/* Clean Editorial Header + Interactive Sound & All-4 Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-2xl space-y-2 text-left">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-rose-600">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>INTERACTIVE 4-SPECIALIST ARCHITECTURE</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-slate-950 leading-tight">
              Four Fixes Built Into{' '}
              <span className="text-rose-600">Every Website.</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tap anywhere on any card for sound FX, visual smash animations, and the bottleneck each discipline solves.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerUnison}
              className="px-4 py-2.5 min-h-[40px] rounded-full bg-slate-950 hover:bg-rose-600 text-white shadow-sm text-xs font-mono font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
              <span>Trigger All 4 ({totalCombo})</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={!isMuted}
              className="px-3.5 py-2.5 min-h-[40px] rounded-full bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs text-xs font-mono font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  <span>Sound ON</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 Rich Jewel-Toned Full-Card Interactive Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CREW_CARDS.map((card) => {
            const TagIcon = card.tagIcon;
            const MonolithIcon = card.monolithIcon;
            const hits = hitCounts[card.id];
            const isAttacking = activeAttacks[card.id];
            const tierInfo = CREW_TIERS[card.id][getTierIdx(hits)];
            const isAwakened = hits >= 6;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => triggerAttack(card.id)}
                className={`relative group text-left rounded-3xl border p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 overflow-hidden cursor-pointer hover:brightness-[1.06] active:scale-[0.985] ${card.cardSurface} ${
                  isAttacking ? 'crew-card-impact' : ''
                }`}
              >
                {/* Top Prismatic Hairline + Dot Matrix + Soft Ambient Orb */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r ${card.topBarClass} opacity-90`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: 'radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-12 -right-10 w-36 h-36 rounded-full blur-2xl ${card.orbClass}`}
                />

                <div className="relative z-10 w-full">
                  {/* Single-Line Header Badges */}
                  <div className="flex items-center justify-between gap-1.5 mb-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9.5px] font-mono font-bold whitespace-nowrap ${card.badgeClass}`}
                    >
                      <TagIcon className="w-3 h-3 shrink-0" />
                      <span>{card.tagText}</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold whitespace-nowrap ${
                        isAwakened
                          ? 'bg-amber-400 text-slate-950 font-black'
                          : 'bg-white/10 text-slate-200 border border-white/15'
                      }`}
                    >
                      {tierInfo.label}
                    </span>
                  </div>

                  {/* Dynamic Interactive Character + Bottleneck Stage */}
                  <div className="relative h-[165px] w-full rounded-2xl bg-slate-950/65 border border-white/10 overflow-hidden mb-3.5 flex items-center justify-between px-2">
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t ${card.stageFloorTint} to-transparent`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-10 opacity-25"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 18px)',
                      }}
                    />

                    {/* Attack Callout Banner */}
                    <div
                      className={`pointer-events-none absolute top-2 inset-x-2 z-20 transition-all duration-200 ${
                        isAttacking ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95'
                      }`}
                    >
                      <div className="px-2.5 py-1 rounded-xl bg-slate-950/95 border border-amber-400/60 shadow-lg text-center">
                        <span className="font-mono font-black text-[10px] text-amber-300 uppercase whitespace-nowrap">
                          {tierInfo.msg}
                        </span>
                      </div>
                    </div>

                    {/* On-Demand Particle VFX Overlay */}
                    <canvas
                      ref={canvasRefs[card.id]}
                      className="pointer-events-none absolute inset-0 w-full h-full z-20"
                    />

                    {/* Left: Custom Illustrated Character */}
                    <div className="relative z-10 w-[132px] h-[145px] flex items-center justify-center shrink-0">
                      <CrewCharacterArt id={card.id} isAttacking={isAttacking} />
                    </div>

                    {/* Right: Bottleneck Target Chip That Reacts on Hit */}
                    <div
                      className={`relative z-[5] w-[82px] h-[106px] rounded-xl bg-white/[0.06] border border-rose-400/35 p-2 flex flex-col items-center justify-center text-center transition-transform duration-300 ${
                        isAttacking ? card.monolithClass : ''
                      }`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-400/40 flex items-center justify-center mb-1.5">
                        <MonolithIcon className="w-3.5 h-3.5 text-rose-300" />
                      </div>
                      <span className="font-display font-bold text-[10px] text-white leading-tight">
                        {card.monolithTitle}
                      </span>
                      <span className="text-[8.5px] font-mono text-slate-300 mt-0.5">
                        {card.monolithSub}
                      </span>
                    </div>
                  </div>

                  {/* Card Copy */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight whitespace-nowrap">
                        {card.title}
                      </h3>
                      <span className={`text-xs font-mono font-extrabold whitespace-nowrap ${card.metricText}`}>
                        {card.metric}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>

                {/* Visual Action Pill Footer (Card itself is the <button>) */}
                <div className="relative z-10 w-full mt-4 pt-3 border-t border-white/10">
                  <div
                    className={`w-full py-2 px-3 rounded-xl border text-[11px] font-mono font-bold flex items-center justify-between transition-all whitespace-nowrap ${
                      isAwakened ? card.btnActiveClass : card.btnClass
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <TagIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{card.actionText}</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        isAwakened ? 'bg-black/20 text-slate-950' : 'bg-white/15 text-amber-300'
                      }`}
                    >
                      {hits}x
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <style>{`
        .crew-char-group {
          transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes crewFloatDark {
            0%, 100% { translate: 0 0; }
            50% { translate: 0 -4px; }
          }
          .crew-idle-float {
            animation: crewFloatDark 3.4s ease-in-out infinite;
          }
          .crew-card-impact {
            animation: crewMicroBump 0.32s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
          }
          @keyframes crewMicroBump {
            25% { translate: 0 -2px; }
            50% { translate: 2px 0; }
            75% { translate: -2px 0; }
          }
        }
        .crew-target-smashed {
          transform: translateX(12px) rotate(8deg) scale(0.9);
          filter: drop-shadow(0 0 12px rgba(244, 63, 94, 0.75));
        }
        .crew-target-sliced {
          transform: translateX(14px) rotate(-10deg) skewX(6deg);
          filter: drop-shadow(0 0 12px rgba(16, 185, 129, 0.75));
        }
        .crew-target-zapped {
          transform: translateY(6px) scale(0.93);
          filter: drop-shadow(0 0 14px rgba(56, 189, 248, 0.85)) brightness(1.3);
        }
        .crew-target-punted {
          transform: translateX(16px) translateY(-8px) rotate(14deg) scale(0.9);
          filter: drop-shadow(0 0 14px rgba(245, 158, 11, 0.85));
        }
      `}</style>
    </section>
  );
}
