// Google Analytics 4 (GA4) + Supabase Lead Event Dispatcher for Merqurie
import { trackLeadEvent } from './supabase';

export function trackEvent(eventName, params = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        ...params,
        timestamp: new Date().toISOString(),
      });
    }
  } catch {
    // Adblockers or disabled tracking safely handled
  }
}

export function trackLeadClick(source, target = 'WhatsApp') {
  trackEvent('generate_lead', {
    event_category: 'Lead Funnel',
    event_label: `${target} - ${source}`,
    source,
  });
  trackLeadEvent({
    eventType: target === 'WhatsApp' ? 'whatsapp_click' : 'lead_click',
    source,
    label: `${target} - ${source}`,
  });
}

export function trackSampleRequest(source) {
  trackEvent('request_sample_preview', {
    event_category: 'Conversion',
    event_label: source || 'Hero Button',
  });
  trackLeadEvent({
    eventType: 'cta_open_enquiry',
    source: source || 'Hero Button',
    label: source || 'Hero Button',
  });
}

export function trackPlanSelect(planName, price) {
  trackEvent('select_pricing_tier', {
    event_category: 'Pricing',
    event_label: planName,
    value: price,
  });
  trackLeadEvent({
    eventType: 'pricing_card_view',
    source: 'Pricing Deck',
    label: planName,
    metadata: { price: price || '' },
  });
}
