import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import Logo from './Logo';

const whatsapp = 'https://wa.me/917358618789?text=Hi%20Jagadish!%20I%20would%20like%20to%20discuss%20a%20website%20for%20my%20business.';

export default function Footer({ onOpenPrototypeModal, onNavigate }) {
  const handleInternalLink = (e, pageId) => {
    if (!onNavigate) return;
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate(pageId);
    }
  };

  return (
    <footer className="bg-slate-950 border-t border-slate-800/90 text-slate-400 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 pb-24 md:pb-16">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left: Brand & Founder Bio */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <Logo isDark={true} className="w-8 h-8" />
            <span className="font-display font-black text-base tracking-[0.18em] text-white">
              MERQURIE
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
            Merqurie takes its name from mercury: the metal that never sits still, and the messenger god known for speed. We engineer digital platforms the same way: fast, fluid, and clear.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-rose-500" /> Chennai, India
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Available for Projects
            </span>
          </div>
        </div>

        {/* Middle: Live Proof & Crawlable Studio Links */}
        <div className="md:col-span-4 space-y-3">
          <p className="text-xs font-mono font-bold tracking-widest uppercase text-white">
            Explore &amp; Live Proof
          </p>
          <ul className="space-y-1.5 text-sm">
            <li>
              <a
                href="/solutions"
                onClick={(e) => handleInternalLink(e, 'solutions')}
                className="inline-flex items-center gap-1.5 py-1 min-h-[28px] text-slate-300 hover:text-white transition-colors"
              >
                <span>Solutions &amp; Packages</span>
              </a>
            </li>
            <li>
              <a
                href="/software"
                onClick={(e) => handleInternalLink(e, 'software')}
                className="inline-flex items-center gap-1.5 py-1 min-h-[28px] text-amber-300 hover:text-amber-200 transition-colors"
              >
                <span>Software &amp; App Development</span>
              </a>
            </li>
            <li>
              <a
                href="/work"
                onClick={(e) => handleInternalLink(e, 'work')}
                className="inline-flex items-center gap-1.5 py-1 min-h-[28px] text-slate-300 hover:text-white transition-colors"
              >
                <span>Live Production Case Studies</span>
              </a>
            </li>
            <li>
              <a
                href="/about"
                onClick={(e) => handleInternalLink(e, 'about')}
                className="inline-flex items-center gap-1.5 py-1 min-h-[28px] text-slate-300 hover:text-white transition-colors"
              >
                <span>About Jagadish &amp; Standards</span>
              </a>
            </li>
            <li>
              <a
                href="https://upskskarate.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-1 min-h-[28px] text-slate-400 hover:text-white transition-colors"
              >
                <span>UPSKS Karate Academy</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </a>
            </li>
            <li>
              <a
                href="https://pmssolution.co.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-1 min-h-[28px] text-slate-400 hover:text-white transition-colors"
              >
                <span>PMS Solution Healthcare</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </a>
            </li>
          </ul>
        </div>

        {/* Right: Direct Founder Contact */}
        <div className="md:col-span-3 space-y-3">
          <p className="text-xs font-mono font-bold tracking-widest uppercase text-white">
            Direct Founder Contact
          </p>
          <div className="space-y-2 text-sm">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 py-1 min-h-[28px] text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 fill-current" />
              <span>+91 73586 18789</span>
            </a>
            <p className="text-xs text-slate-400">
              Personal oversight on every website build. No account managers, no junior handoffs.
            </p>
            <button
              onClick={onOpenPrototypeModal}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-rose-400 hover:text-rose-300 transition-colors py-1.5 min-h-[28px] cursor-pointer"
            >
              <span>Start a Project Conversation</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      <div className="max-w-6xl mx-auto pt-8 mt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
        <p>© {new Date().getFullYear()} Merqurie Systems. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
          <span>Engineered for speed in Chennai, India. Built with React &amp; Tailwind.</span>
          <a
            href="/admin"
            onClick={(e) => handleInternalLink(e, 'admin')}
            className="text-slate-400 hover:text-white underline-offset-4 hover:underline transition-colors"
          >
            Founder Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
