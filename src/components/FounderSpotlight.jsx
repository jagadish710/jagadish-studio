import React from 'react';
import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { GoogleLogo, AmazonLogo, TuringLogo } from './CompanyLogos';

export default function FounderSpotlight({ onNavigateToAbout }) {
  return (
    <section
      id="leadership"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-[#F8FAFC] text-slate-900 border-t border-slate-200/80"
    >
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Compact Avatar + Identity */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 text-center sm:text-left">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-xs">
              <img
                src="/images/jagadish_founder.webp"
                alt="Jagadish - Founder and Principal Systems Engineer"
                width="448"
                height="556"
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-50 border border-emerald-200 text-emerald-800">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Direct Build • Zero Outsourcing</span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                Engineered Directly by Jagadish
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
                Former engineer at Amazon and Google Gemini AI evaluator via Turing—building fast websites you own outright.
              </p>

              {/* Inline Credibility Chips */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-mono font-semibold text-slate-800">
                  <AmazonLogo className="w-3.5 h-3.5 text-slate-900" />
                  <span>Amazon</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-mono font-semibold text-slate-800">
                  <GoogleLogo className="w-3.5 h-3.5" />
                  <span>Google Gemini AI</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-mono font-semibold text-slate-800">
                  <TuringLogo className="w-3.5 h-3.5" />
                  <span>Turing</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                  <MapPin className="w-3 h-3 text-rose-600" />
                  <span>Chennai &amp; Global</span>
                </span>
              </div>
            </div>
          </div>

          {/* Minimal Action Link to Dedicated About Page */}
          <div className="shrink-0 w-full md:w-auto flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (onNavigateToAbout) {
                  onNavigateToAbout();
                } else {
                  window.history.pushState({ page: 'about' }, '', '/about');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="w-full sm:w-auto px-5 py-3 min-h-[42px] rounded-2xl bg-slate-950 hover:bg-rose-600 text-white text-xs font-mono font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>About Jagadish &amp; Standards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
