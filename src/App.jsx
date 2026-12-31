import React, { useState, useEffect, Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import HomePage from './pages/HomePage';
import { trackLeadEvent } from './lib/supabase';

const SolutionsPage = lazy(() => import('./pages/SolutionsPage'));
const SoftwarePage = lazy(() => import('./pages/SoftwarePage'));
const WorkPage = lazy(() => import('./pages/WorkPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const PrototypeModal = lazy(() => import('./components/PrototypeModal'));

const PAGE_PATHS = {
  home: '/',
  solutions: '/solutions',
  software: '/software',
  work: '/work',
  about: '/about',
  admin: '/admin',
};

const PATH_TO_PAGE = {
  '/': 'home',
  '/solutions': 'solutions',
  '/software': 'software',
  '/work': 'work',
  '/about': 'about',
  '/admin': 'admin',
};

const PAGE_META = {
  home: {
    title: 'Merqurie — Custom Business Website Developer | Fast Sites & Zero Retainers',
    description:
      'Merqurie is an independent custom web engineering studio founded by Jagadish (ex-Amazon, Google AI evaluator) in Chennai, India. Fast mobile-first business websites (~0.5 MB/page) with 1-tap WhatsApp leads, 10s phone edits, 100% code ownership, and zero monthly retainers.',
  },
  solutions: {
    title: 'Solutions & Packages — Custom Business Websites | Merqurie',
    description:
      'Explore Merqurie website packages: Starter Edge, Growth Engine, and Custom Cloud. Hand-coded performance, 10-second phone edits, WhatsApp lead routing, and 100% code ownership.',
  },
  software: {
    title: 'Software, Mobile Apps & AI Systems Development | Merqurie',
    description:
      'Custom web software, iOS and Android apps, private CRMs, client portals, payment systems, and Gemini AI workflows built by Merqurie with 100% client source code ownership.',
  },
  work: {
    title: 'Live Production Work & Case Studies | Merqurie',
    description:
      'Inspect live production websites engineered by Merqurie including PMS Solution Healthcare (pmssolution.co.in) and UPSKS Karate Academy (upskskarate.com).',
  },
  about: {
    title: 'About Jagadish — Ex-Amazon Engineer & Google AI Evaluator | Merqurie',
    description:
      'Meet Jagadish, founder of Merqurie. Former technical engineer at Amazon and Google Gemini AI evaluator building fast, zero-retainer websites for businesses worldwide.',
  },
  admin: {
    title: 'Merqurie Cockpit — Private Founder Portal',
    description: 'Authenticated executive portal for Merqurie.',
  },
};

function resolvePageFromLocation() {
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (PATH_TO_PAGE[cleanPath]) return PATH_TO_PAGE[cleanPath];

  // Backward compatibility for legacy hash URLs like /#work or /#home
  const legacyHash = window.location.hash.replace('#', '');
  if (PAGE_PATHS[legacyHash]) return legacyHash;

  return 'home';
}

export default function App() {
  const [prototypeModalOpen, setPrototypeModalOpen] = useState(false);
  const [activePage, setActivePage] = useState(resolvePageFromLocation);

  useEffect(() => {
    // Clean up legacy /#page URLs on initial load without adding a history entry
    const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
    const legacyHash = window.location.hash.replace('#', '');
    if (cleanPath === '/' && PAGE_PATHS[legacyHash]) {
      window.history.replaceState({ page: legacyHash }, '', PAGE_PATHS[legacyHash]);
    }

    const handlePopState = () => {
      setActivePage(resolvePageFromLocation());
    };
    window.addEventListener('popstate', handlePopState);

    // Capture all WhatsApp CTA taps across every page/component automatically
    const handleGlobalWhatsAppClick = (e) => {
      const anchor = e.target?.closest?.('a[href*="wa.me"]');
      if (!anchor) return;
      const section = anchor.closest('section, header, footer, nav, [role="dialog"]');
      const source = section?.id || section?.getAttribute('aria-label') || section?.tagName?.toLowerCase() || 'link';
      trackLeadEvent({
        eventType: 'whatsapp_click',
        source,
        label: (anchor.textContent || 'WhatsApp').trim().slice(0, 120),
      });
    };
    document.addEventListener('click', handleGlobalWhatsAppClick, true);

    // Warm route chunks and compressed showcase/founder WebP assets during idle time
    const prefetchSecondaryRoutesAndImages = () => {
      if (navigator.connection?.saveData) return;
      import('./pages/SolutionsPage');
      import('./pages/SoftwarePage');
      import('./pages/WorkPage');
      import('./pages/AboutPage');
      [
        '/images/pms_real.webp',
        '/images/pms_mobile_real.webp',
        '/images/upsks_real.webp',
        '/images/upsks_mobile_real.webp',
        '/images/jagadish_founder.webp',
        '/images/storefront_catalog.webp',
        '/images/cockpit_cms.webp',
      ].forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    };

    const idleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(prefetchSecondaryRoutesAndImages, { timeout: 2200 })
        : setTimeout(prefetchSecondaryRoutesAndImages, 1200);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleGlobalWhatsAppClick, true);
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      } else {
        clearTimeout(idleId);
      }
    };
  }, []);

  useEffect(() => {
    const meta = PAGE_META[activePage] || PAGE_META.home;
    const canonicalUrl = `https://merqurie.com${PAGE_PATHS[activePage] || '/'}`;
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);

    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) {
      robotsEl.setAttribute(
        'content',
        activePage === 'admin'
          ? 'noindex, nofollow'
          : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
    }

    if (activePage !== 'admin') {
      trackLeadEvent({
        eventType: 'page_view',
        source: 'router',
        label: activePage,
        pagePath: PAGE_PATHS[activePage] || '/',
      });
    }
  }, [activePage]);

  const openPlan = () => {
    trackLeadEvent({
      eventType: 'open_enquiry_modal',
      source: activePage,
      label: 'Start a Project',
      pagePath: PAGE_PATHS[activePage] || '/',
    });
    setPrototypeModalOpen(true);
  };

  const selectPage = (page) => {
    const nextPage = PAGE_PATHS[page] ? page : 'home';
    const nextPath = PAGE_PATHS[nextPage];
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({ page: nextPage }, '', nextPath);
    }
    setActivePage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pages = {
    home: <HomePage onOpenPrototypeModal={openPlan} setActivePage={selectPage} />,
    solutions: <SolutionsPage onOpenPrototypeModal={openPlan} />,
    software: <SoftwarePage onOpenPrototypeModal={openPlan} />,
    work: <WorkPage onOpenPrototypeModal={openPlan} />,
    about: <AboutPage onOpenPrototypeModal={openPlan} />,
    admin: <AdminPage onBackToSite={() => selectPage('home')} />,
  };

  const isAdminRoute = activePage === 'admin';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased selection:bg-rose-500/15 selection:text-rose-900">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      
      {/* Top Studio Navbar (hidden in full-screen Liquid Glass /admin app shell) */}
      {!isAdminRoute && (
        <Navbar
          onOpenPrototypeModal={openPlan}
          activePage={activePage}
          setActivePage={selectPage}
          isDark={false}
        />
      )}

      {/* Dynamic Multi-Page Main Content View */}
      <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-slate-400 font-mono text-xs">Loading...</div>}>
          {pages[activePage] || pages.home}
        </Suspense>
      </main>

      {/* Footer & Public Bottom Nav hidden inside /admin app shell */}
      {!isAdminRoute && (
        <>
          <Footer
            onOpenPrototypeModal={openPlan}
            onNavigate={selectPage}
          />
          <MobileBottomNav
            activePage={activePage}
            setActivePage={selectPage}
            onOpenChat={openPlan}
            chatOpen={false}
            isDark={false}
          />
        </>
      )}

      {/* Project Conversation Modal */}
      {prototypeModalOpen && (
        <Suspense fallback={null}>
          <PrototypeModal
            isOpen={prototypeModalOpen}
            onClose={() => setPrototypeModalOpen(false)}
            isDark={false}
          />
        </Suspense>
      )}

    </div>
  );
}
