const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  cleanUrl &&
  supabaseAnonKey &&
  cleanUrl !== 'https://your-project.supabase.co' &&
  !cleanUrl.includes('placeholder')
);

let cachedClientPromise = null;

/**
 * Lazily loads @supabase/supabase-js only when authenticated Admin features need it,
 * keeping initial homepage JavaScript minimal for visitors.
 */
export async function getSupabaseClient() {
  if (!isSupabaseConfigured) return null;
  if (!cachedClientPromise) {
    cachedClientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(cleanUrl, supabaseAnonKey)
    );
  }
  return cachedClientPromise;
}

/**
 * Inserts a customer inquiry into public.inquiries without chaining .select(),
 * because anon clients have INSERT permission only and zero SELECT access to protect lead PII.
 */
export async function saveInquiry({
  businessName,
  industry = 'Business website',
  phone,
  targetUrl = 'merqurie.com',
  notes = '',
  source = 'modal',
}) {
  if (!isSupabaseConfigured || !cleanUrl || !supabaseAnonKey) {
    console.info('[Client Telemetry] Staging inquiry processed locally');
    return { success: false, offline: true };
  }

  try {
    const cleanPayload = {
      business_name: (businessName || 'Unnamed Business').trim().slice(0, 120),
      industry: (industry || 'Business website').trim().slice(0, 100),
      phone: (phone || '').trim().slice(0, 35),
      target_url: (targetUrl || 'merqurie.com').trim().slice(0, 200),
      notes: (notes || '').trim().slice(0, 1000),
      source: (source || 'modal').trim().slice(0, 60),
    };

    const res = await fetch(`${cleanUrl}/rest/v1/inquiries`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(cleanPayload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${errText}`.trim());
    }

    return { success: true };
  } catch (err) {
    console.warn('[Supabase Warning] Could not save inquiry:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Persists lightweight visitor interaction events (CTA taps, WhatsApp clicks, page views)
 * using keepalive so outbound navigation to wa.me never cancels tracking.
 */
export function trackLeadEvent({
  eventType,
  source = '',
  label = '',
  pagePath = typeof window !== 'undefined' ? window.location.pathname : '/',
  metadata = {},
}) {
  if (!isSupabaseConfigured || !cleanUrl || !supabaseAnonKey || !eventType) return;

  try {
    const payload = {
      event_type: String(eventType).slice(0, 60),
      source: String(source || '').slice(0, 100),
      label: String(label || '').slice(0, 160),
      page_path: String(pagePath || '/').slice(0, 160),
      metadata: metadata && typeof metadata === 'object' ? metadata : {},
    };

    fetch(`${cleanUrl}/rest/v1/lead_events`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {}
}
