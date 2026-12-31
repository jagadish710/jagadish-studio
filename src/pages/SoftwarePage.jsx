import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  Code2,
  Cpu,
  Database,
  Layers,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { saveInquiry, trackLeadEvent } from '../lib/supabase';

const whatsappBase = 'https://wa.me/917358618789';

const GLASS_SURFACE =
  'backdrop-blur-2xl bg-white/[0.08] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_24px_60px_rgba(2,6,23,0.55)]';

const CAPABILITIES = [
  {
    num: '01',
    id: 'mobile-apps',
    title: 'iOS, Android & Mobile Web Apps',
    tag: 'MOBILE ENGINEERING',
    icon: Smartphone,
    accent: 'from-sky-400 via-cyan-300 to-indigo-400',
    pillTone: 'bg-sky-400/15 text-sky-200 border-sky-300/30',
    desc: 'Smooth mobile apps and installable web apps for bookings, catalogs, loyalty rewards, and field teams — built around real thumb ergonomics.',
    bullets: [
      'Fast React Native / Progressive Web App architecture',
      'Offline-resilient state and instant WhatsApp deep links',
      'Push alerts, photo uploads, and OTP/login security',
    ],
    timeline: '5–10 Days',
  },
  {
    num: '02',
    id: 'custom-crm',
    title: 'Custom SaaS, CRMs & Admin Portals',
    tag: 'BUSINESS SOFTWARE',
    icon: Database,
    accent: 'from-emerald-400 via-teal-300 to-cyan-400',
    pillTone: 'bg-emerald-400/15 text-emerald-200 border-emerald-300/30',
    desc: 'Replace messy Excel sheets with private role-based dashboards for student admissions, hospital equipment tracking, inventory, or client billing.',
    bullets: [
      'Postgres database with Row-Level Security (RLS)',
      'Custom invoice / quote PDF generation in 1 click',
      'Multi-user permissions with zero per-seat SaaS tax',
    ],
    timeline: '4–8 Days',
  },
  {
    num: '03',
    id: 'ai-automation',
    title: 'AI Workflows & Lead Assistants',
    tag: 'FRONTIER AI SYSTEMS',
    icon: Bot,
    accent: 'from-rose-400 via-pink-400 to-amber-300',
    pillTone: 'bg-rose-400/15 text-rose-200 border-rose-300/30',
    desc: 'Practical Gemini & LLM automation trained around your real services — qualifying buyers, summarizing leads, and automating repetitive follow-ups.',
    bullets: [
      'Evaluated with frontier Gemini & Claude AI rigor',
      'Automated enquiry classification and instant routing',
      'Zero hallucinated pricing — grounded in your catalog',
    ],
    timeline: '3–6 Days',
  },
  {
    num: '04',
    id: 'payments-apis',
    title: 'Global Payments, APIs & Cloud Sync',
    tag: 'PRODUCTION INFRA',
    icon: Workflow,
    accent: 'from-amber-300 via-orange-400 to-rose-400',
    pillTone: 'bg-amber-400/15 text-amber-200 border-amber-300/30',
    desc: 'Connect Stripe, Wise, Razorpay / UPI, webhooks, and custom backend APIs securely with full GitHub source code transferred to your company.',
    bullets: [
      'PCI-safe hosted checkout + instant webhook verification',
      'Edge-deployed APIs with HSTS and strict CSP headers',
      '100% client source code & cloud ownership forever',
    ],
    timeline: '3–7 Days',
  },
];

const APP_SCOPES = [
  {
    id: 'app',
    label: 'Mobile App',
    headline: 'iOS, Android & Field App Architecture',
    stack: ['React Native / PWA', 'Push Notifications', 'Offline Sync', 'Supabase Auth'],
    delivery: '5–10 Days',
    benefit: 'Launch customer or staff mobile apps without bloated agency retainers.',
  },
  {
    id: 'saas',
    label: 'Custom CRM / Portal',
    headline: 'Private Operations Cockpit & Database',
    stack: ['Postgres + RLS', 'Role Access', 'CSV / PDF Reports', '10s Mobile Control'],
    delivery: '4–8 Days',
    benefit: 'Own your internal business software outright — zero monthly per-seat SaaS bills.',
  },
  {
    id: 'ai',
    label: 'AI & Automation',
    headline: 'Practical AI Assistant & Lead Engine',
    stack: ['Gemini / LLM API', 'Catalog Grounding', 'WhatsApp Routing', 'Lead Scoring'],
    delivery: '3–6 Days',
    benefit: 'Turn cold visitors into structured qualified enquiries automatically 24/7.',
  },
  {
    id: 'checkout',
    label: 'Booking & Payments',
    headline: 'Client Portals & Multi-Currency Billing',
    stack: ['Stripe + Wise', 'UPI / Razorpay', 'Slot Calendar', 'Auto Receipts'],
    delivery: '3–7 Days',
    benefit: 'Accept payments in USD, GBP, AED, EUR, SGD, or INR directly to your account.',
  },
];

export default function SoftwarePage({ onOpenPrototypeModal }) {
  const [selectedScopeId, setSelectedScopeId] = useState('app');
  const [bizInput, setBizInput] = useState('');

  const activeScope = APP_SCOPES.find((s) => s.id === selectedScopeId) || APP_SCOPES[0];

  const handleScopeWhatsApp = () => {
    const cleanBiz = bizInput.trim() || 'my company';
    const msg = encodeURIComponent(
      `Hi Jagadish! I want to scope a custom ${activeScope.label} build (${activeScope.headline}) for ${cleanBiz}. Can we discuss timeline & the 10% Launch Offer?`
    );
    trackLeadEvent({
      eventType: 'software_scope_whatsapp',
      source: 'SoftwarePage',
      label: activeScope.label,
      metadata: { businessName: cleanBiz },
    });
    if (bizInput.trim()) {
      saveInquiry({
        businessName: bizInput.trim(),
        industry: `Software: ${activeScope.label}`,
        phone: 'WhatsApp Scope',
        targetUrl: '/software',
        source: 'software_configurator',
      });
    }
    window.open(`${whatsappBase}?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#050914] text-white relative overflow-hidden pt-24 sm:pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      {/* Ambient Liquid Glass Mesh Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[540px] h-[540px] rounded-full bg-rose-600/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-24 w-[480px] h-[480px] rounded-full bg-sky-500/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-24 w-[460px] h-[460px] rounded-full bg-amber-400/15 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10 space-y-16 sm:space-y-20">
        {/* 1. Liquid Glass Hero + Launch Offer Eyebrow */}
        <header className="text-center max-w-4xl mx-auto space-y-5">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-xl bg-white/[0.09] border border-white/20 text-[11px] font-mono font-bold shadow-lg">
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black uppercase tracking-wider">
              10% Launch Offer
            </span>
            <span className="text-slate-200 uppercase tracking-wider">
              CUSTOM SOFTWARE • MOBILE APPS • AI SYSTEMS
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black font-display tracking-tight leading-[1.08]">
            Custom Software &amp; Apps Built With{' '}
            <span className="bg-gradient-to-r from-amber-300 via-rose-300 to-sky-300 bg-clip-text text-transparent">
              Liquid Clarity &amp; Zero Lock-In.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Beyond high-speed business websites, Merqurie architects bespoke web applications, mobile apps, operations CRMs, and Gemini/Claude AI workflows — engineered directly by Jagadish with 100% source code ownership.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenPrototypeModal}
              className="w-full sm:w-auto px-7 py-3.5 min-h-[44px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs uppercase tracking-wider shadow-[0_12px_30px_rgba(250,204,21,0.28)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Scope Custom Software (10% Off)</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <a
              href={`${whatsappBase}?text=${encodeURIComponent(
                'Hi Jagadish! I want to discuss a Custom Software or Mobile App project with Merqurie.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-3.5 min-h-[44px] rounded-2xl backdrop-blur-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/25 text-white font-mono font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 fill-emerald-400 text-emerald-400 shrink-0" />
              <span>Chat Directly on WhatsApp</span>
            </a>
          </div>
        </header>

        {/* 2. Liquid Glass Interactive App Scope Previewer (iPhone Glassmorphism Dock) */}
        <section
          aria-label="Interactive Software Architecture Configurator"
          className={`rounded-[2rem] p-6 sm:p-10 relative overflow-hidden ${GLASS_SURFACE}`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-300">
                <Layers className="w-3.5 h-3.5" />
                <span>INTERACTIVE LIQUID GLASS STACK</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
                Select What You Want to Build
              </h2>

              {/* Frosted Glass Segmented Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-black/30 border border-white/10 backdrop-blur-xl">
                {APP_SCOPES.map((scope) => {
                  const isActive = scope.id === selectedScopeId;
                  return (
                    <button
                      key={scope.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setSelectedScopeId(scope.id);
                        trackLeadEvent({
                          eventType: 'software_tab_select',
                          source: 'SoftwarePage',
                          label: scope.label,
                        });
                      }}
                      className={`py-2.5 px-3 min-h-[40px] rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-slate-950 shadow-md'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                      }`}
                    >
                      {scope.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-xl font-bold font-display text-white">
                    {activeScope.headline}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-400/15 border border-emerald-400/35 text-emerald-200">
                    {activeScope.delivery}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeScope.benefit}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {activeScope.stack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono bg-white/[0.09] border border-white/15 text-slate-100"
                    >
                      <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                      <span>{tech}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Translucent iPhone Glass Estimator Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl p-5 sm:p-6 backdrop-blur-2xl bg-slate-950/65 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] space-y-4 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Instant Architecture Brief</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-mono font-bold">
                    10% OFF Launch
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="software-biz-name"
                    className="block text-[11px] font-mono text-slate-300 mb-1.5"
                  >
                    Your Business / App Name (optional)
                  </label>
                  <input
                    id="software-biz-name"
                    type="text"
                    maxLength={100}
                    placeholder="e.g. Apex Clinics / BrightLogix"
                    value={bizInput}
                    onChange={(e) => setBizInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/[0.08] border border-white/20 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:border-amber-300 transition-colors"
                  />
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 space-y-1.5 text-xs text-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Selected Track</span>
                    <strong className="font-mono text-white">{activeScope.label}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Typical Turnaround</span>
                    <strong className="font-mono text-emerald-300">{activeScope.delivery}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Code Ownership</span>
                    <strong className="font-mono text-amber-300">100% Full GitHub</strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleScopeWhatsApp}
                  className="w-full py-3.5 px-4 min-h-[46px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-mono font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/25 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white shrink-0" />
                  <span>Send {activeScope.label} Brief on WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. 4 Liquid Glass Capability Cards */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-sky-300 block">
              FULL-STACK CAPABILITIES
            </span>
            <h2 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white">
              What We Engineer End-to-End
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Clean interfaces on the front, fortified Postgres &amp; edge APIs underneath.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <article
                  key={cap.id}
                  className={`rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between text-left ${GLASS_SURFACE}`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r ${cap.accent}`}
                  />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-mono font-bold ${cap.pillTone}`}
                      >
                        <Code2 className="w-3 h-3" />
                        <span>
                          {cap.num} • {cap.tag}
                        </span>
                      </span>
                      <div className="w-10 h-10 rounded-2xl bg-white/[0.1] border border-white/20 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-extrabold font-display text-white mb-2">
                        {cap.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {cap.desc}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-white/10">
                      {cap.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-slate-200">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5 stroke-[3]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      <span>Est. Build: {cap.timeline}</span>
                    </span>
                    <button
                      type="button"
                      onClick={onOpenPrototypeModal}
                      className="text-amber-300 hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>Plan Build</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Sovereignty Guarantee & Launch Offer Footer Banner */}
        <section
          className={`rounded-3xl p-6 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6 ${GLASS_SURFACE}`}
        >
          <div className="space-y-1.5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              <span>100% CODE SOVEREIGNTY • ZERO MONTHLY SOFTWARE RENTALS</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-display text-white">
              Have an app, portal, or automation idea?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Book a quick scoping chat directly with Jagadish and lock in your 10% Launch Partner discount with a written milestone quote.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={onOpenPrototypeModal}
              className="w-full sm:w-auto px-6 py-3.5 min-h-[44px] rounded-2xl bg-white hover:bg-amber-300 text-slate-950 font-mono font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Claim 10% Launch Scope</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
