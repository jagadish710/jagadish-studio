import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Inbox,
  Lock,
  LogOut,
  MousePointerClick,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

const GLASS_PANEL =
  'backdrop-blur-2xl bg-white/[0.08] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_24px_60px_rgba(2,6,23,0.55)]';

const STATUS_BADGES = {
  new: 'bg-amber-400/20 text-amber-200 border-amber-300/40',
  contacted: 'bg-sky-400/20 text-sky-200 border-sky-300/40',
  qualified: 'bg-indigo-400/20 text-indigo-200 border-indigo-300/40',
  won: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/40',
  archived: 'bg-white/10 text-slate-300 border-white/20',
};

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default function AdminPage({ onBackToSite }) {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [inquiries, setInquiries] = useState([]);
  const [events, setEvents] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Poster Studio controls
  const [offerBadge, setOfferBadge] = useState('10% OFF LAUNCH OFFER');
  const [posterHeadline, setPosterHeadline] = useState('WEBSITES, APPS & CUSTOM SOFTWARE');
  const [posterHandle, setPosterHandle] = useState('@merqurie');
  const [posterCode, setPosterCode] = useState('FIRST 5 SLOTS • CODE: MERQ10');
  const posterCanvasRef = useRef(null);

  const isAdmin = session?.user?.app_metadata?.role === 'admin';

  const loadDashboardData = useCallback(async () => {
    const client = await getSupabaseClient();
    if (!client) return;
    setLoadingData(true);
    setDataError('');
    try {
      const [inqRes, evRes] = await Promise.all([
        client.from('inquiries').select('*').order('created_at', { ascending: false }).limit(200),
        client.from('lead_events').select('*').order('created_at', { ascending: false }).limit(250),
      ]);
      if (inqRes.error) throw inqRes.error;
      if (evRes.error) throw evRes.error;
      setInquiries(inqRes.data || []);
      setEvents(evRes.data || []);
    } catch (err) {
      setDataError(err.message || 'Could not load Supabase records.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let sub = null;
    (async () => {
      const client = await getSupabaseClient();
      if (!client) {
        setCheckingAuth(false);
        return;
      }
      const { data } = await client.auth.getSession();
      setSession(data?.session || null);
      setCheckingAuth(false);

      const listener = client.auth.onAuthStateChange((_ev, nextSession) => {
        setSession(nextSession || null);
      });
      sub = listener?.data?.subscription || null;
    })();
    return () => {
      sub?.unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (session && isAdmin) {
      loadDashboardData();
    }
  }, [session, isAdmin, loadDashboardData]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSigningIn(true);
    try {
      const client = await getSupabaseClient();
      if (!client) {
        throw new Error('Supabase is not configured in environment variables.');
      }
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      setSession(data.session);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Invalid credentials.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    const client = await getSupabaseClient();
    await client?.auth.signOut();
    setSession(null);
    setInquiries([]);
    setEvents([]);
  };

  const handleUpdateStatus = async (id, nextStatus) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('inquiries').update({ status: nextStatus }).eq('id', id);
    if (!error) {
      setInquiries((prev) => prev.map((row) => (row.id === id ? { ...row, status: nextStatus } : row)));
    }
  };

  const handleDeleteInquiry = async (id) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('inquiries').delete().eq('id', id);
    if (!error) {
      setInquiries((prev) => prev.filter((row) => row.id !== id));
      setConfirmDeleteId(null);
    }
  };

  const copyPhone = (id, phone) => {
    navigator.clipboard?.writeText(phone || '');
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const exportCsv = () => {
    const headers = ['id', 'business_name', 'industry', 'phone', 'source', 'status', 'created_at'];
    const rows = inquiries.map((r) =>
      headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merqurie-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Computed metrics & 7-day chart series
  const stats = useMemo(() => {
    const newLeads = inquiries.filter((i) => i.status === 'new').length;
    const whatsappTaps = events.filter((e) => e.event_type.includes('whatsapp')).length;
    const modalOpens = events.filter((e) => e.event_type === 'open_enquiry_modal' || e.event_type === 'cta_open_enquiry').length;

    const sourceMap = {};
    events.forEach((ev) => {
      const key = ev.source || ev.page_path || 'site';
      sourceMap[key] = (sourceMap[key] || 0) + 1;
    });
    const topSources = Object.entries(sourceMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const days = [];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - d);
      const isoPrefix = dt.toISOString().slice(0, 10);
      const label = dt.toLocaleDateString('en-IN', { weekday: 'short' });
      const dayEv = events.filter((e) => (e.created_at || '').startsWith(isoPrefix)).length;
      const dayInq = inquiries.filter((i) => (i.created_at || '').startsWith(isoPrefix)).length;
      days.push({ label, count: dayEv + dayInq * 3, rawEvents: dayEv, rawInq: dayInq });
    }
    const maxDay = Math.max(1, ...days.map((d) => d.count));

    return { newLeads, whatsappTaps, modalOpens, topSources, days, maxDay };
  }, [inquiries, events]);

  const filteredInquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.business_name?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.industry?.toLowerCase().includes(q)
      );
    });
  }, [inquiries, searchTerm, statusFilter]);

  // Render high-res Instagram/WhatsApp Poster directly onto Canvas for 1-click download
  const drawPosterCanvas = useCallback((size = 'portrait') => {
    const canvas = posterCanvasRef.current;
    if (!canvas) return null;
    const W = 1080;
    const H = size === 'square' ? 1080 : 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Deep studio gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070B16');
    bg.addColorStop(0.55, '#0F152A');
    bg.addColorStop(1, '#060811');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glows
    const g1 = ctx.createRadialGradient(W * 0.85, H * 0.14, 10, W * 0.85, H * 0.14, 420);
    g1.addColorStop(0, 'rgba(225, 29, 72, 0.28)');
    g1.addColorStop(1, 'rgba(225, 29, 72, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.2, H * 0.6, 10, W * 0.2, H * 0.6, 460);
    g2.addColorStop(0, 'rgba(250, 204, 21, 0.16)');
    g2.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // Dot grid texture
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = 40; x < W; x += 34) {
      for (let y = 40; y < H; y += 34) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Header Logo Emblem + MERQURIE Wordmark
    ctx.save();
    drawRoundedRect(ctx, 76, 68, 72, 72, 18);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Stylized M ribbons matching favicon.svg
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(95, 121);
    ctx.lineTo(95, 87);
    ctx.lineTo(112, 108);
    ctx.stroke();
    ctx.strokeStyle = '#FB7185';
    ctx.beginPath();
    ctx.moveTo(112, 108);
    ctx.lineTo(129, 87);
    ctx.lineTo(129, 121);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 40px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MERQURIE', 168, 108);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 19px "Space Grotesk", sans-serif';
    ctx.fillText('EX-AMAZON ENGINEER • ZERO MONTHLY RETAINERS', 168, 137);

    // High-Luminance YELLOW Focal Badge (People spot yellow first!)
    const badgeY = size === 'square' ? 178 : 206;
    drawRoundedRect(ctx, 76, badgeY, W - 152, 104, 24);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.fillStyle = '#090D16';
    ctx.textAlign = 'center';
    ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(offerBadge.toUpperCase(), W / 2, badgeY + 67);

    // Giant Clear Headline
    ctx.textAlign = 'left';
    const headY = badgeY + 190;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 66px "Plus Jakarta Sans", sans-serif';
    const words = posterHeadline.split(' ');
    const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
    const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    ctx.fillText(line1, 76, headY);
    ctx.fillStyle = '#FACC15';
    ctx.fillText(line2, 76, headY + 78);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Built Fast. Owned 100% By You. Launch In Days.', 76, headY + 138);

    // Frosted Liquid Glass Feature Panel
    const cardY = headY + 178;
    const cardH = size === 'square' ? 305 : 405;
    drawRoundedRect(ctx, 76, cardY, W - 152, cardH, 32);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const bullets = [
      { title: 'Custom Websites, Mobile Apps & AI', sub: 'Fast ≈0.5 MB speed — zero WordPress bloat' },
      { title: '1-Tap WhatsApp Leads & 10s Edits', sub: 'Update prices & text from your own phone' },
      { title: 'Zero Monthly Fees • 100% Your Code', sub: 'Full GitHub, domain & cloud handover' },
    ];
    bullets.forEach((b, idx) => {
      const by = cardY + (size === 'square' ? 68 : 88) + idx * (size === 'square' ? 86 : 114);
      ctx.beginPath();
      ctx.arc(124, by - 10, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#10B981';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(b.title, 158, by);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(b.sub, 158, by + 34);
    });

    // Bottom Yellow High-Action Strip
    const ctaY = H - 184;
    drawRoundedRect(ctx, 76, ctaY, W - 152, 92, 24);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.fillStyle = '#090D16';
    ctx.textAlign = 'center';
    ctx.font = '900 33px "Space Grotesk", sans-serif';
    ctx.fillText('merqurie.com   |   WhatsApp: +91 73586 18789', W / 2, ctaY + 58);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 23px "Space Grotesk", sans-serif';
    ctx.fillText(`${posterCode}   •   IG: ${posterHandle}`, W / 2, H - 46);
    ctx.textAlign = 'left';

    return canvas;
  }, [offerBadge, posterHeadline, posterHandle, posterCode]);

  useEffect(() => {
    if (activeTab === 'poster') {
      drawPosterCanvas('portrait');
    }
  }, [activeTab, drawPosterCanvas]);

  const downloadPoster = (size) => {
    const canvas = drawPosterCanvas(size);
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `merqurie-launch-poster-${size}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#050814] text-white relative overflow-hidden pt-24 sm:pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      {/* Subtle Ambient Liquid Glass Backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 right-0 w-[520px] h-[520px] rounded-full bg-indigo-600/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 w-[480px] h-[480px] rounded-full bg-rose-600/15 blur-[140px]"
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {checkingAuth ? (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className={`px-6 py-4 rounded-2xl font-mono text-xs text-slate-200 ${GLASS_PANEL}`}>
              Checking secure session...
            </div>
          </div>
        ) : !session ? (
          /* ================= 1. SECURE APPLE LIQUID GLASS LOGIN GATE ================= */
          <div className="max-w-md mx-auto pt-4 sm:pt-10">
            <div className={`rounded-[2rem] p-6 sm:p-9 space-y-6 ${GLASS_PANEL}`}>
              <div className="space-y-2 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white/[0.12] border border-white/25 flex items-center justify-center shadow-lg">
                  <Lock className="w-6 h-6 text-amber-300" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight">
                  Merqurie Admin Cockpit
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">
                  Private founder portal for live enquiries, click analytics, and promo posters.
                </p>
              </div>

              {!isSupabaseConfigured && (
                <div role="alert" className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">
                  Supabase URL &amp; Key are missing in this environment. Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> first.
                </div>
              )}

              {authError && (
                <div role="alert" className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">
                  {authError}
                </div>
              )}

              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-mono text-slate-200 mb-1.5">
                    Founder Email
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    placeholder="founder@merqurie.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 min-h-[48px] rounded-xl bg-white/[0.08] border border-white/20 text-white placeholder:text-slate-400 text-base focus:outline-none focus:border-amber-300"
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="block text-xs font-mono text-slate-200 mb-1.5">
                    Password / Security PIN
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-12 min-h-[48px] rounded-xl bg-white/[0.08] border border-white/20 text-white placeholder:text-slate-400 text-base focus:outline-none focus:border-amber-300"
                    />
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full py-3.5 px-5 min-h-[48px] rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-mono font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-400/20 cursor-pointer transition-colors"
                >
                  {signingIn ? 'Verifying...' : 'Sign In'}
                </button>
              </form>

              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                Protected by Supabase Auth &amp; Postgres Row-Level Security. Create your founder user in Supabase Dashboard → Authentication → Users.
              </p>
            </div>
          </div>
        ) : !isAdmin ? (
          /* Signed in user lacks admin claim */
          <div className="max-w-md mx-auto pt-8">
            <div className={`rounded-3xl p-6 sm:p-8 text-center space-y-4 ${GLASS_PANEL}`}>
              <ShieldCheck className="w-10 h-10 text-amber-300 mx-auto" />
              <h1 className="text-xl font-bold font-display">Account Signed In — Awaiting Admin Role</h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                Signed in as <strong>{session.user.email}</strong>, which does not yet have <code>app_metadata.role = "admin"</code> assigned in Supabase RLS.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-mono font-bold cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          /* ================= 2. FULL LIQUID GLASS EXECUTIVE PORTAL ================= */
          <div className="space-y-6">
            {/* Top Liquid Glass Cockpit Header & Segmented Tabs */}
            <div className={`rounded-3xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${GLASS_PANEL}`}>
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-rose-500 text-slate-950 flex items-center justify-center shadow-lg shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight">
                      Merqurie Cockpit
                    </h1>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-300/35">
                      LIVE DB
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-mono truncate">{session.user.email}</p>
                </div>
              </div>

              {/* Frosted iOS Segmented Pill Navigation */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1 p-1 rounded-2xl bg-black/35 border border-white/15">
                  {[
                    { id: 'overview', label: 'Overview', icon: BarChart3 },
                    { id: 'inquiries', label: `Enquiries (${inquiries.length})`, icon: Inbox },
                    { id: 'events', label: `Clicks (${events.length})`, icon: MousePointerClick },
                    { id: 'poster', label: 'Poster Studio', icon: Download },
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-mono font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-slate-950 shadow-sm'
                            : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                        }`}
                      >
                        <TabIcon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={loadDashboardData}
                  aria-label="Refresh Supabase records"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/35 text-rose-100 text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock</span>
                </button>
              </div>
            </div>

            {dataError && (
              <div role="alert" className="p-4 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">
                {dataError}
              </div>
            )}

            {/* TAB 1: OVERVIEW + CHARTS */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Enquiries', value: inquiries.length, tone: 'text-amber-300' },
                    { label: 'Pending New Leads', value: stats.newLeads, tone: 'text-rose-300' },
                    { label: 'WhatsApp Button Taps', value: stats.whatsappTaps, tone: 'text-emerald-300' },
                    { label: 'Total Tracked Clicks', value: events.length, tone: 'text-sky-300' },
                  ].map((kpi) => (
                    <div key={kpi.label} className={`rounded-3xl p-5 ${GLASS_PANEL}`}>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 block">
                        {kpi.label}
                      </span>
                      <strong className={`text-3xl sm:text-4xl font-black font-display mt-1 block ${kpi.tone}`}>
                        {kpi.value}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* 7-Day Activity Bar Chart */}
                  <div className={`lg:col-span-7 rounded-3xl p-6 ${GLASS_PANEL}`}>
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-lg font-bold font-display">7-Day Traffic &amp; Lead Pulse</h2>
                        <p className="text-xs text-slate-300">Combined enquiries, CTA clicks, and views per day</p>
                      </div>
                      <Activity className="w-5 h-5 text-amber-300" />
                    </div>
                    <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
                      {stats.days.map((d) => {
                        const pct = Math.max(8, Math.round((d.count / stats.maxDay) * 100));
                        return (
                          <div key={d.label} className="flex flex-col items-center justify-end h-full gap-2">
                            <span className="text-[10px] font-mono text-slate-300">
                              {d.rawEvents + d.rawInq}
                            </span>
                            <div className="w-full max-w-[38px] bg-white/[0.07] rounded-xl h-28 flex items-end p-1 border border-white/10">
                              <div
                                className="w-full rounded-lg bg-gradient-to-t from-rose-500 via-amber-400 to-emerald-300 transition-all duration-500"
                                style={{ height: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-mono text-slate-300">{d.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Click Sources */}
                  <div className={`lg:col-span-5 rounded-3xl p-6 ${GLASS_PANEL}`}>
                    <h2 className="text-lg font-bold font-display mb-1">Top Engagement Sources</h2>
                    <p className="text-xs text-slate-300 mb-4">Where visitors click WhatsApp or open plans</p>
                    {stats.topSources.length === 0 ? (
                      <p className="text-xs text-slate-400 py-8 text-center">No click events recorded yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {stats.topSources.map(([src, count]) => (
                          <div key={src} className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-mono">
                              <span className="text-white truncate">{src}</span>
                              <span className="text-amber-300 font-bold">{count}</span>
                            </div>
                            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                                style={{ width: `${Math.min(100, Math.round((count / Math.max(1, events.length)) * 100))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ENQUIRIES CRM INBOX */}
            {activeTab === 'inquiries' && (
              <div className={`rounded-3xl p-5 sm:p-6 space-y-5 ${GLASS_PANEL}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      placeholder="Search business, phone, or type..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 min-h-[42px] rounded-xl bg-white/[0.08] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {['all', 'new', 'contacted', 'qualified', 'won', 'archived'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-mono font-bold capitalize border cursor-pointer ${
                          statusFilter === st
                            ? 'bg-white text-slate-950 border-white'
                            : 'bg-white/[0.06] text-slate-300 border-white/15 hover:bg-white/15'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={exportCsv}
                      className="px-3 py-1.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/30 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-300">
                    No matching enquiries yet. Test submitting the **Enquire Now** modal on the homepage!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredInquiries.map((item) => {
                      const cleanDigits = (item.phone || '').replace(/[^\d]/g, '');
                      const replyUrl = cleanDigits.length >= 8
                        ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(`Hi ${item.business_name}! Jagadish here from Merqurie regarding your ${item.industry} enquiry.`)}`
                        : null;

                      return (
                        <div
                          key={item.id}
                          className="p-4 sm:p-5 rounded-2xl bg-black/25 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <strong className="text-base font-bold font-display text-white">
                                {item.business_name}
                              </strong>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                                  STATUS_BADGES[item.status] || STATUS_BADGES.new
                                }`}
                              >
                                {item.status}
                              </span>
                              <span className="text-[11px] font-mono text-slate-400">
                                {formatDate(item.created_at)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300">
                              Scope: <strong className="text-white">{item.industry}</strong> • Phone:{' '}
                              <span className="font-mono text-amber-300">{item.phone}</span> • Source:{' '}
                              <span className="font-mono text-sky-300">{item.source}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Change status for ${item.business_name}`}
                              value={item.status}
                              onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                              className="px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-xs font-mono text-white cursor-pointer"
                            >
                              {['new', 'contacted', 'qualified', 'won', 'archived'].map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => copyPhone(item.id, item.phone)}
                              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono inline-flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                            </button>

                            {replyUrl && (
                              <a
                                href={replyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-mono font-bold inline-flex items-center gap-1.5"
                              >
                                <WhatsAppIcon className="w-3.5 h-3.5 fill-white" />
                                <span>Reply</span>
                              </a>
                            )}

                            {confirmDeleteId === item.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteInquiry(item.id)}
                                className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-mono font-bold cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                aria-label="Delete enquiry"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: LIVE VISITOR CLICKS STREAM */}
            {activeTab === 'events' && (
              <div className={`rounded-3xl p-5 sm:p-6 space-y-4 ${GLASS_PANEL}`}>
                <div>
                  <h2 className="text-lg font-bold font-display">Real-Time Click &amp; Page Stream</h2>
                  <p className="text-xs text-slate-300">
                    Every WhatsApp tap, pricing card selection, enquiry modal open, and route view captured automatically.
                  </p>
                </div>

                {events.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-400">No events logged yet.</p>
                ) : (
                  <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-2xl bg-black/25 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full font-mono font-bold bg-sky-400/15 text-sky-200 border border-sky-300/30">
                            {ev.event_type}
                          </span>
                          <span className="font-semibold text-white">{ev.label || 'Interaction'}</span>
                          {ev.source && (
                            <span className="font-mono text-slate-400">via {ev.source}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 font-mono text-slate-400 shrink-0">
                          <span className="text-emerald-300">{ev.page_path}</span>
                          <span>{formatDate(ev.created_at)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: INSTANT HIGH-RES LAUNCH POSTER STUDIO */}
            {activeTab === 'poster' && (
              <div className={`rounded-3xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${GLASS_PANEL}`}>
                <div className="lg:col-span-5 space-y-4">
                  <h2 className="text-xl font-black font-display">Instagram Launch Poster Studio</h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Built with bright high-luminance yellow focal hierarchy so prospects spot your 10% Offer in under 0.5 seconds. Customize copy and export crisp HD PNGs.
                  </p>

                  <div>
                    <label htmlFor="poster-offer" className="block text-xs font-mono text-slate-200 mb-1">
                      Yellow Offer Hook
                    </label>
                    <input
                      id="poster-offer"
                      type="text"
                      value={offerBadge}
                      onChange={(e) => setOfferBadge(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/20 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="poster-head" className="block text-xs font-mono text-slate-200 mb-1">
                      Main Bold Headline
                    </label>
                    <input
                      id="poster-head"
                      type="text"
                      value={posterHeadline}
                      onChange={(e) => setPosterHeadline(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/20 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="poster-handle" className="block text-xs font-mono text-slate-200 mb-1">
                        Instagram Handle
                      </label>
                      <input
                        id="poster-handle"
                        type="text"
                        value={posterHandle}
                        onChange={(e) => setPosterHandle(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/20 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="poster-code" className="block text-xs font-mono text-slate-200 mb-1">
                        Scarcity / Code
                      </label>
                      <input
                        id="poster-code"
                        type="text"
                        value={posterCode}
                        onChange={(e) => setPosterCode(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/20 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => downloadPoster('portrait')}
                      className="flex-1 py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download 1080×1350 (IG)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadPoster('square')}
                      className="flex-1 py-3 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-mono font-bold text-xs uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>1080×1080 Square</span>
                    </button>
                  </div>

                  {onBackToSite && (
                    <button
                      type="button"
                      onClick={onBackToSite}
                      className="text-xs font-mono text-sky-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Back to Public Website</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="lg:col-span-7 flex justify-center">
                  <canvas
                    ref={posterCanvasRef}
                    className="w-full max-w-[400px] h-auto rounded-3xl border border-white/20 shadow-2xl"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
