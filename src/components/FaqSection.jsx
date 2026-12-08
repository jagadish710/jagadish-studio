import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';

const whatsapp = 'https://wa.me/917358618789?text=Hi%20Jagadish!%20I%20have%20a%20question%20about%20a%20website%20project.';

export default function FaqSection({ onOpenPrototypeModal }) {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: 'What is Merqurie?',
      a: 'Merqurie is an independent web engineering studio based in Chennai, India, founded by Jagadish (former engineer at Amazon & Google Gemini AI evaluator via Turing). We build lean, mobile-first business websites around 0.5 MB per page with 1-tap WhatsApp leads and 100% client ownership.',
    },
    {
      q: 'Why work with Merqurie instead of a template agency or freelancer?',
      a: 'Template agencies charge recurring retainers for bloated 6–8 second WordPress sites built by junior staff. With Merqurie, you work directly with the principal engineer for big-tech build speed, zero plugin bloat, and direct WhatsApp support.',
    },
    {
      q: 'Do you charge any recurring monthly maintenance or retainer fees?',
      a: 'No. Zero mandatory monthly retainers. Our clean static edge builds run without fragile plugin updates, so you pay once for the build and own the entire asset outright.',
    },
    {
      q: 'Can I really edit text and prices from my phone in 10 seconds?',
      a: 'Yes. Every website ships with a secure mobile admin view where you log in from your phone, update headlines, prices, or announcements, and publish live changes immediately without developer dependency.',
    },
    {
      q: 'Do I own 100% of the code, domain, and cloud accounts?',
      a: 'Yes, 100%. At launch we hand over full GitHub source code access, domain DNS keys, and hosting control directly into your business name.',
    },
  ];

  return (
    <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-[#F8FAFC] text-slate-900 border-t border-slate-200/80">
      <div className="max-w-4xl mx-auto relative z-10">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono mb-3 bg-white border border-slate-200 text-slate-800 shadow-xs">
            <HelpCircle className="w-3.5 h-3.5 text-rose-600" />
            <span className="uppercase tracking-wider font-semibold">FREQUENTLY ASKED QUESTIONS</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 mb-4 font-display">
            Everything You Need to{' '}
            <span className="text-rose-600">Know.</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Direct, honest answers about pricing, ownership, timelines, and how we work together.
          </p>
        </div>

        {/* Accordion FAQ List */}
        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'bg-white border-rose-400 shadow-md shadow-rose-100/50'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-bold text-sm sm:text-base text-slate-950">
                    {faq.q}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Contact Help */}
        <div className="mt-12 text-center p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <h3 className="text-sm font-bold text-slate-950">
              Have a specific question about your business website?
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Ask Jagadish directly on WhatsApp. No sales pitch, just honest engineering answers.
            </p>
          </div>

          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all shrink-0"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

      </div>
    </section>
  );
}
