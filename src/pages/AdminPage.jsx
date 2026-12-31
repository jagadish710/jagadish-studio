import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bell,
  Bot,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Lock,
  LogOut,
  Phone,
  PhoneCall,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { renderMerquriePoster } from '../components/admin/posterCanvas';
import {
  BulkImportModal,
  LeadEditorModal,
  MINDSET_OPTIONS,
  PIPELINE_STATUSES,
} from '../components/admin/LeadModal';

const GLASS_PANEL =
  'backdrop-blur-2xl bg-white/[0.08] border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_20px_50px_rgba(2,6,23,0.52)]';

const STATUS_MAP = Object.fromEntries(PIPELINE_STATUSES.map((s) => [s.id, s]));
const MINDSET_MAP = Object.fromEntries(MINDSET_OPTIONS.map((m) => [m.id, m]));

function istDateKey(iso = new Date().toISOString()) {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return new Date(dt.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

function formatShortIst(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildMindsetWaDraft(item) {
  const name = item.business_name || 'there';
  const scope = item.industry || 'website & app build';
  const drafts = {
    price_sensitive: `Hi ${name}! Jagadish from Merqurie (merqurie.com). Sharing our zero-monthly-retainer build details — we also have 10% OFF Launch Code MERQ10 this week + a free 24h sample homepage preview first so you pay only if you love it.`,
    hot: `Hi ${name}! Great speaking with you! Sharing Merqurie's live builds: https://pmssolution.co.in and https://upskskarate.com. I can get a free 24h preview of your ${scope} ready right away — let's lock in your 10% MERQ10 slot!`,
    comparing: `Hi ${name}! Jagadish here from Merqurie. Unlike WordPress templates with monthly fees, we hand-code ~0.5 MB mobile sites with 10s phone edits and 100% source code ownership. Check https://merqurie.com & let me know if I should draft a free sample.`,
    busy_later: `Hi ${name}! No rush at all — just dropping my WhatsApp from Merqurie (merqurie.com) so you have it handy. Whenever free, reply YES and I will prepare a free 24h preview for your business.`,
  };
  return (
    drafts[item.mindset] ||
    `Hi ${name}! Jagadish here from Merqurie (merqurie.com) following up on our chat regarding ${scope}. Happy to prepare a free 24h sample preview + 10% Launch Offer (MERQ10). Should I share two live links?`
  );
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
  const [dailyTarget, setDailyTarget] = useState(40);
  const [renderNowMs, setRenderNowMs] = useState(() => Date.now());
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [bulkOpen, setBulkOpen] = useState(false);

  // Poster Studio controls
  const [offerBadge, setOfferBadge] = useState('10% OFF LAUNCH OFFER • CODE: MERQ10');
  const [posterHeadline, setPosterHeadline] = useState('WEBSITES, APPS & AI SOFTWARE');
  const [posterHandle, setPosterHandle] = useState('@merqurie');
  const [posterQrUrl, setPosterQrUrl] = useState('https://merqurie.com/?utm_source=poster');
  const posterCanvasRef = useRef(null);

  const isAdmin = session?.user?.app_metadata?.role === 'admin';

  const loadDashboardData = useCallback(async () => {
    const client = await getSupabaseClient();
    if (!client) return;
    setLoadingData(true);
    setDataError('');
    try {
      const [inqRes, evRes, setRes] = await Promise.all([
        client.from('inquiries').select('*').order('created_at', { ascending: false }).limit(400),
        client.from('lead_events').select('*').order('created_at', { ascending: false }).limit(250),
        client.from('studio_settings').select('daily_call_target').eq('id', 'default').maybeSingle(),
      ]);
      if (inqRes.error) throw inqRes.error;
      if (evRes.error) throw evRes.error;
      setInquiries(inqRes.data || []);
      setEvents(evRes.data || []);
      setRenderNowMs(Date.now());
      if (setRes.data?.daily_call_target) {
        setDailyTarget(setRes.data.daily_call_target);
      }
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
    return () => sub?.unsubscribe?.();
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
      if (!client) throw new Error('Supabase URL/key missing.');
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

  const updateDailyTarget = async (nextGoal) => {
    const clamped = Math.max(10, Math.min(200, Number(nextGoal) || 40));
    setDailyTarget(clamped);
    const client = await getSupabaseClient();
    if (!client) return;
    await client.from('studio_settings').upsert({ id: 'default', daily_call_target: clamped });
  };

  const handleDialAndLogCall = async (item) => {
    const client = await getSupabaseClient();
    const nowIso = new Date().toISOString();
    const nextCalls = (item.call_count || 0) + 1;
    const nextStatus = item.status === 'new' ? 'contacted' : item.status;

    setInquiries((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, call_count: nextCalls, last_called_at: nowIso, status: nextStatus } : r,
      ),
    );
    if (client) {
      await client
        .from('inquiries')
        .update({ call_count: nextCalls, last_called_at: nowIso, status: nextStatus })
        .eq('id', item.id);
    }
  };

  const handleQueueWhatsAppBot = async (item) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const nextWa = item.whatsapp_status === 'queued' ? 'none' : 'queued';
    setInquiries((prev) => prev.map((r) => (r.id === item.id ? { ...r, whatsapp_status: nextWa } : r)));
    await client.from('inquiries').update({ whatsapp_status: nextWa }).eq('id', item.id);
  };

  const handleSaveLead = async (payload) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const nowIso = new Date().toISOString();

    if (payload.id) {
      const existing = inquiries.find((r) => r.id === payload.id);
      const patch = {
        business_name: payload.business_name,
        phone: payload.phone,
        city: payload.city,
        industry: payload.industry,
        status: payload.status,
        mindset: payload.mindset,
        remarks: payload.remarks,
        follow_up_at: payload.follow_up_at,
        whatsapp_status: payload.whatsapp_status,
        whatsapp_queued_message: payload.whatsapp_queued_message,
        deal_value_inr: payload.deal_value_inr,
        ...(payload.logCallNow
          ? { call_count: (existing?.call_count || 0) + 1, last_called_at: nowIso }
          : {}),
      };
      const { data, error } = await client
        .from('inquiries')
        .update(patch)
        .eq('id', payload.id)
        .select('*')
        .single();
      if (!error && data) {
        setInquiries((prev) => prev.map((r) => (r.id === payload.id ? data : r)));
      }
    } else {
      const row = {
        business_name: payload.business_name,
        phone: payload.phone,
        city: payload.city,
        industry: payload.industry,
        source: 'cold_call',
        status: payload.status,
        mindset: payload.mindset,
        remarks: payload.remarks,
        follow_up_at: payload.follow_up_at,
        whatsapp_status: payload.whatsapp_status,
        whatsapp_queued_message: payload.whatsapp_queued_message,
        deal_value_inr: payload.deal_value_inr,
        call_count: payload.logCallNow ? 1 : 0,
        last_called_at: payload.logCallNow ? nowIso : null,
      };
      const { data, error } = await client.from('inquiries').insert(row).select('*').single();
      if (!error && data) {
        setInquiries((prev) => [data, ...prev]);
      }
    }
  };

  const handleBulkImport = async (rows) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const { data, error } = await client.from('inquiries').insert(rows).select('*');
    if (!error && Array.isArray(data)) {
      setInquiries((prev) => [...data, ...prev]);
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
    setTimeout(() => setCopiedId(null), 1500);
  };

  const exportCsv = () => {
    const headers = [
      'id',
      'business_name',
      'phone',
      'city',
      'industry',
      'status',
      'mindset',
      'call_count',
      'last_called_at',
      'follow_up_at',
      'whatsapp_status',
      'remarks',
      'deal_value_inr',
    ];
    const rows = inquiries.map((r) =>
      headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','),
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merqurie-outreach-${istDateKey()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const today = istDateKey(new Date(renderNowMs).toISOString());
    const nowMs = renderNowMs;
    const callsToday = inquiries.filter((i) => i.last_called_at && istDateKey(i.last_called_at) === today).length;
    const counts = { new: 0, contacted: 0, qualified: 0, idle: 0, won: 0, dropped: 0 };
    const dueReminders = [];

    inquiries.forEach((i) => {
      if (Object.hasOwn(counts, i.status)) counts[i.status] += 1;
      if (i.follow_up_at && !['won', 'dropped', 'archived'].includes(i.status)) {
        dueReminders.push({
          ...i,
          isOverdue: new Date(i.follow_up_at).getTime() <= nowMs,
        });
      }
    });
    dueReminders.sort((a, b) => new Date(a.follow_up_at) - new Date(b.follow_up_at));

    const overdueCount = dueReminders.filter((r) => r.isOverdue).length;
    const waQueued = inquiries.filter((i) => i.whatsapp_status === 'queued').length;
    const waTaps = events.filter((e) => (e.event_type || '').includes('whatsapp')).length;

    const days = [];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(renderNowMs);
      dt.setDate(dt.getDate() - d);
      const dayKey = istDateKey(dt.toISOString());
      const label = dt.toLocaleDateString('en-IN', { weekday: 'short' });
      const dayCalls = inquiries.filter((i) => i.last_called_at && istDateKey(i.last_called_at) === dayKey).length;
      const dayEv = events.filter((e) => e.created_at && istDateKey(e.created_at) === dayKey).length;
      days.push({ label, score: dayCalls * 3 + dayEv, dayCalls, dayEv });
    }
    const maxDay = Math.max(1, ...days.map((d) => d.score));

    return {
      today,
      callsToday,
      counts,
      dueReminders: dueReminders.slice(0, 8),
      overdueCount,
      waQueued,
      waTaps,
      days,
      maxDay,
    };
  }, [inquiries, events, renderNowMs]);

  const filteredInquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const nowMs = renderNowMs;
    return inquiries.filter((item) => {
      if (statusFilter === 'due') {
        if (!item.follow_up_at || ['won', 'dropped', 'archived'].includes(item.status)) return false;
      } else if (statusFilter === 'wa_queue') {
        if (item.whatsapp_status !== 'queued') return false;
      } else if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.business_name?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.city?.toLowerCase().includes(q) ||
        item.remarks?.toLowerCase().includes(q) ||
        item.industry?.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (statusFilter === 'due') {
        return new Date(a.follow_up_at).getTime() - new Date(b.follow_up_at).getTime();
      }
      const aOverdue = a.follow_up_at && new Date(a.follow_up_at).getTime() <= nowMs ? 1 : 0;
      const bOverdue = b.follow_up_at && new Date(b.follow_up_at).getTime() <= nowMs ? 1 : 0;
      if (aOverdue !== bOverdue) return bOverdue - aOverdue;
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [inquiries, searchTerm, statusFilter, renderNowMs]);

  useEffect(() => {
    if (activeTab === 'poster' && posterCanvasRef.current) {
      renderMerquriePoster(posterCanvasRef.current, {
        size: 'portrait',
        offerBadge,
        headline: posterHeadline,
        handle: posterHandle,
        qrUrl: posterQrUrl,
      });
    }
  }, [activeTab, offerBadge, posterHeadline, posterHandle, posterQrUrl]);

  const downloadPoster = (size) => {
    const canvas = renderMerquriePoster(posterCanvasRef.current, {
      size,
      offerBadge,
      headline: posterHeadline,
      handle: posterHandle,
      qrUrl: posterQrUrl,
    });
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `merqurie-poster-qr-${size}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const progressPct = Math.min(100, Math.round((stats.callsToday / Math.max(1, dailyTarget)) * 100));
  const ringCircumference = 2 * Math.PI * 38;
  const ringOffset = ringCircumference * (1 - progressPct / 100);

  return (
    <div className="min-h-[100dvh] bg-[#050814] text-white relative overflow-x-clip pb-28 md:pb-12">
      {/* Ambient Liquid Glass Backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-28 right-0 w-[440px] h-[440px] rounded-full bg-indigo-600/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 w-[420px] h-[420px] rounded-full bg-rose-600/15 blur-[130px]"
      />

      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-3 sm:pt-6 relative z-10">
        {checkingAuth ? (
          <div className="min-h-[75dvh] flex items-center justify-center">
            <div className={`px-6 py-4 rounded-2xl font-mono text-xs text-slate-200 ${GLASS_PANEL}`}>
              Checking session...
            </div>
          </div>
        ) : !session ? (
          /* ================= 1. LOGIN GATE ================= */
          <div className="max-w-md mx-auto pt-8 sm:pt-14">
            <div className={`rounded-[2rem] p-6 sm:p-8 space-y-5 ${GLASS_PANEL}`}>
              {onBackToSite && (
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>merqurie.com</span>
                </button>
              )}
              <div className="space-y-2 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white/[0.12] border border-white/25 flex items-center justify-center">
                  <Lock className="w-6 h-6 text-amber-300" />
                </div>
                <h1 className="text-2xl font-black font-display tracking-tight">Merqurie Cockpit</h1>
                <p className="text-xs text-slate-300">Founder Dialer, Follow-Ups &amp; QR Poster Studio</p>
              </div>

              {!isSupabaseConfigured && (
                <div role="alert" className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">
                  Missing Supabase env vars.
                </div>
              )}

              {authError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">
                  {authError}
                </div>
              )}

              <form onSubmit={handleSignIn} className="space-y-3.5">
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-mono text-slate-200 mb-1">
                    Email
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jkversatile710@gmail.com"
                    className="w-full px-4 py-3 min-h-[48px] rounded-xl bg-white/[0.08] border border-white/20 text-white placeholder:text-slate-400 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="block text-xs font-mono text-slate-200 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full px-4 py-3 pr-12 min-h-[48px] rounded-xl bg-white/[0.08] border border-white/20 text-white placeholder:text-slate-400 text-base"
                    />
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full py-3.5 min-h-[48px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  {signingIn ? 'Opening...' : 'Unlock Cockpit'}
                </button>
              </form>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="max-w-md mx-auto pt-12">
            <div className={`rounded-3xl p-6 text-center space-y-4 ${GLASS_PANEL}`}>
              <ShieldCheck className="w-10 h-10 text-amber-300 mx-auto" />
              <h1 className="text-lg font-bold font-display">Admin Claim Required</h1>
              <p className="text-xs text-slate-300">{session.user.email} is not marked as admin.</p>
              <button type="button" onClick={handleSignOut} className="px-5 py-2.5 rounded-xl bg-white/15 text-xs font-mono font-bold cursor-pointer">
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          /* ================= 2. APP SHELL COCKPIT ================= */
          <div className="space-y-4">
            {/* Compact Sticky App Header */}
            <header className={`sticky top-2.5 z-30 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 ${GLASS_PANEL}`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 to-rose-500 text-slate-950 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-black text-sm sm:text-base truncate">Merqurie</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="Live Supabase Connected" />
                    {stats.overdueCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('due');
                          setActiveTab('calls');
                        }}
                        className="px-1.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-[10px] font-mono font-bold text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Bell className="w-3 h-3" />
                        <span>{stats.overdueCount}</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] font-mono text-slate-300 truncate tabular-nums">
                    {stats.callsToday}/{dailyTarget} calls • {stats.counts.won} won
                  </p>
                </div>
              </div>

              {/* Desktop Single-Row Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Admin sections"
                className="hidden md:inline-flex items-center gap-1 p-1 rounded-xl bg-black/35 border border-white/15 overflow-x-auto no-scrollbar"
              >
                {[
                  { id: 'overview', label: 'Pulse', icon: BarChart3 },
                  { id: 'calls', label: `Calls (${inquiries.length})`, icon: PhoneCall },
                  { id: 'events', label: `Signals (${events.length})`, icon: Activity },
                  { id: 'poster', label: 'QR Poster', icon: QrCode },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-3 py-1.5 rounded-lg text-xs font-mono font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-slate-950 border-b-2 border-amber-400'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Icon-Only Quick Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingLead(null);
                    setEditorOpen(true);
                  }}
                  aria-label="Log cold call"
                  className="hidden md:inline-flex px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-mono font-black items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Call</span>
                </button>
                <button
                  type="button"
                  onClick={loadDashboardData}
                  aria-label="Refresh data"
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
                </button>
                {onBackToSite && (
                  <button
                    type="button"
                    onClick={onBackToSite}
                    aria-label="Open public website"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Lock and sign out"
                  className="w-10 h-10 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/35 text-rose-200 flex items-center justify-center cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </header>

            {dataError && (
              <div role="alert" className="p-3 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">
                {dataError}
              </div>
            )}

            {/* ==================== TAB 1: PULSE & 40-CALL GOAL ==================== */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* Compact Daily 40-Call Goal Card + Outcome Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className={`lg:col-span-5 rounded-3xl p-4 sm:p-5 flex items-center gap-4 ${GLASS_PANEL}`}>
                    <div className="relative w-24 h-24 shrink-0">
                      <svg viewBox="0 0 92 92" className="w-full h-full -rotate-90">
                        <circle cx="46" cy="46" r="38" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                        <circle
                          cx="46"
                          cy="46"
                          r="38"
                          fill="none"
                          stroke="#FACC15"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
                        <span className="text-xl font-black font-display leading-none">{stats.callsToday}</span>
                        <span className="text-[10px] font-mono text-slate-300">/{dailyTarget}</span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-amber-300 inline-flex items-center gap-1">
                          <Target className="w-3.5 h-3.5" />
                          <span>Today&apos;s Goal</span>
                        </span>
                        <span className="text-xs font-mono text-emerald-300 font-bold tabular-nums">{progressPct}%</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {[25, 40, 60].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => updateDailyTarget(g)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                              dailyTarget === g ? 'bg-white text-slate-950' : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {g}/d
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLead(null);
                            setEditorOpen(true);
                          }}
                          className="ml-auto px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-mono font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Log</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Compact Icon Outcome Bar */}
                  <div className={`lg:col-span-7 rounded-3xl p-4 sm:p-5 grid grid-cols-5 gap-2 ${GLASS_PANEL}`}>
                    {[
                      { id: 'contacted', label: 'Contact', val: stats.counts.contacted, tone: 'text-sky-300' },
                      { id: 'qualified', label: 'Qualify', val: stats.counts.qualified, tone: 'text-indigo-300' },
                      { id: 'idle', label: 'Idle', val: stats.counts.idle, tone: 'text-purple-300' },
                      { id: 'won', label: 'Won', val: stats.counts.won, tone: 'text-emerald-300' },
                      { id: 'dropped', label: 'Drop', val: stats.counts.dropped, tone: 'text-rose-300' },
                    ].map((tile) => (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => {
                          setStatusFilter(tile.id);
                          setActiveTab('calls');
                        }}
                        className="p-2.5 rounded-2xl bg-black/25 hover:bg-white/10 border border-white/10 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <strong className={`text-xl sm:text-2xl font-black font-display tabular-nums ${tile.tone}`}>
                          {tile.val}
                        </strong>
                        <span className="text-[10px] font-mono text-slate-300 truncate">{tile.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Due & Upcoming Telegram Reminders + 7-Day Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className={`lg:col-span-6 rounded-3xl p-4 sm:p-5 space-y-3 ${GLASS_PANEL}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold font-display inline-flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-amber-300" />
                        <span>Follow-Up Queue</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-300">Auto-pings Telegram</span>
                    </div>

                    {stats.dueReminders.length === 0 ? (
                      <p className="text-xs text-slate-400 py-5 text-center">
                        No follow-ups scheduled. Tap edit on any call to set a reminder.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {stats.dueReminders.map((r) => {
                          const digits = (r.phone || '').replace(/[^\d]/g, '');
                          return (
                            <div
                              key={r.id}
                              className={`p-3 rounded-2xl flex items-center justify-between gap-2 border ${
                                r.isOverdue
                                  ? 'bg-rose-500/15 border-rose-400/40'
                                  : 'bg-black/25 border-white/10'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <strong className="text-xs font-bold truncate">{r.business_name}</strong>
                                  <span>{MINDSET_MAP[r.mindset]?.emoji || ''}</span>
                                </div>
                                <p className="text-[10px] font-mono text-amber-300">
                                  {r.isOverdue ? 'DUE • ' : ''}
                                  {formatShortIst(r.follow_up_at)}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {digits.length >= 7 && (
                                  <a
                                    href={`tel:${digits}`}
                                    onClick={() => handleDialAndLogCall(r)}
                                    aria-label={`Call ${r.business_name}`}
                                    className="w-9 h-9 rounded-xl bg-sky-500/25 border border-sky-400/40 flex items-center justify-center"
                                  >
                                    <Phone className="w-3.5 h-3.5 text-sky-200" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  aria-label={`Edit ${r.business_name}`}
                                  onClick={() => {
                                    setEditingLead(r);
                                    setEditorOpen(true);
                                  }}
                                  className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer"
                                >
                                  <SlidersHorizontal className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className={`lg:col-span-6 rounded-3xl p-4 sm:p-5 space-y-3 ${GLASS_PANEL}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold font-display inline-flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-emerald-300" />
                        <span>7-Day Pulse</span>
                      </span>
                      <span className="text-[10px] font-mono text-emerald-300">
                        {stats.waQueued} WA queued · {stats.waTaps} WA taps
                      </span>
                    </div>

                    <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
                      {stats.days.map((d) => {
                        const pct = Math.max(10, Math.round((d.score / stats.maxDay) * 100));
                        return (
                          <div key={d.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                            <span className="text-[10px] font-mono text-slate-300 tabular-nums">{d.dayCalls}</span>
                            <div className="w-full max-w-[34px] bg-white/[0.07] rounded-xl h-24 flex items-end p-1 border border-white/10">
                              <div
                                className="w-full rounded-lg bg-gradient-to-t from-rose-500 via-amber-400 to-emerald-300"
                                style={{ height: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">{d.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 2: CALLS & LEAD CRM ==================== */}
            {activeTab === 'calls' && (
              <div className="space-y-3">
                {/* Search + Quick Actions Bar */}
                <div className={`rounded-2xl p-3 space-y-2.5 ${GLASS_PANEL}`}>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        placeholder="Search name, phone, remarks..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 min-h-[42px] rounded-xl bg-black/30 border border-white/15 text-sm text-white placeholder:text-slate-400"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setBulkOpen(true)}
                      aria-label="Bulk CSV import"
                      className="h-[42px] px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span className="hidden sm:inline">Import CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={exportCsv}
                      aria-label="Export CSV"
                      className="h-[42px] w-[42px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Single-Row Horizontal Scrollable Stage Filter */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'due', label: 'Due ⏰' },
                      { id: 'new', label: 'New' },
                      { id: 'contacted', label: 'Contacted' },
                      { id: 'qualified', label: 'Qualified' },
                      { id: 'idle', label: 'Idle' },
                      { id: 'won', label: 'Won 🏆' },
                      { id: 'dropped', label: 'Dropped' },
                      { id: 'wa_queue', label: 'WA Bot 🤖' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={statusFilter === f.id}
                        onClick={() => setStatusFilter(f.id)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-mono font-bold whitespace-nowrap shrink-0 border cursor-pointer ${
                          statusFilter === f.id
                            ? 'bg-white text-slate-950 border-white'
                            : 'bg-white/[0.06] text-slate-300 border-white/15'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compact Mobile-First Icon Cards */}
                {filteredInquiries.length === 0 ? (
                  <div className={`rounded-3xl p-10 text-center space-y-3 ${GLASS_PANEL}`}>
                    <p className="text-sm text-slate-300">No leads match this filter yet.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLead(null);
                        setEditorOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
                    >
                      + Log First Call
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredInquiries.map((item) => {
                      const cleanDigits = (item.phone || '').replace(/[^\d]/g, '');
                      const telHref = cleanDigits.length >= 7 ? `tel:${cleanDigits}` : null;
                      const waHref =
                        cleanDigits.length >= 7
                          ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(buildMindsetWaDraft(item))}`
                          : null;
                      const statusObj = STATUS_MAP[item.status] || STATUS_MAP.new;
                      const mindsetObj = MINDSET_MAP[item.mindset];
                      const isOverdue =
                        item.follow_up_at &&
                        new Date(item.follow_up_at).getTime() <= renderNowMs &&
                        !['won', 'dropped', 'archived'].includes(item.status);

                      return (
                        <article
                          key={item.id}
                          className={`rounded-2xl p-3.5 sm:p-4 space-y-2.5 border ${
                            isOverdue
                              ? 'bg-rose-950/30 border-rose-400/45'
                              : 'bg-white/[0.06] border-white/15 backdrop-blur-xl'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h2 className="text-sm sm:text-base font-bold font-display text-white truncate">
                                {item.business_name}
                              </h2>
                              <p className="text-[11px] font-mono text-slate-300 truncate">
                                {item.phone}
                                {item.city ? ` · ${item.city}` : ''}
                                {item.call_count ? ` · ${item.call_count}x` : ''}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {mindsetObj && mindsetObj.id !== 'neutral' && (
                                <span
                                  title={`Mindset: ${mindsetObj.label}`}
                                  className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/10 border border-white/15"
                                >
                                  {mindsetObj.emoji} {mindsetObj.label}
                                </span>
                              )}
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${statusObj.tone}`}>
                                {statusObj.label}
                              </span>
                            </div>
                          </div>

                          {(item.remarks || item.notes || item.follow_up_at) && (
                            <div className="text-xs text-slate-300 space-y-1">
                              {(item.remarks || item.notes) && (
                                <p className="line-clamp-2 text-slate-200">{item.remarks || item.notes}</p>
                              )}
                              {item.follow_up_at && (
                                <p className={`text-[10px] font-mono inline-flex items-center gap-1 ${isOverdue ? 'text-rose-300 font-bold' : 'text-amber-300'}`}>
                                  <Bell className="w-3 h-3" />
                                  <span>{isOverdue ? 'DUE: ' : 'Remind: '} {formatShortIst(item.follow_up_at)}</span>
                                </p>
                              )}
                            </div>
                          )}

                          {/* Icon-First Touch Dock */}
                          <div className="pt-1 flex items-center justify-between gap-1.5 border-t border-white/10">
                            <div className="flex items-center gap-1.5">
                              {telHref && (
                                <a
                                  href={telHref}
                                  onClick={() => handleDialAndLogCall(item)}
                                  aria-label={`Call ${item.business_name}`}
                                  className="h-10 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200 text-xs font-mono font-bold inline-flex items-center gap-1"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">Call</span>
                                </a>
                              )}
                              {waHref && (
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`WhatsApp ${item.business_name}`}
                                  className="h-10 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-mono font-bold inline-flex items-center gap-1"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5 fill-white" />
                                  <span className="hidden sm:inline">WA</span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleQueueWhatsAppBot(item)}
                                aria-label="Toggle Gemini WhatsApp bot queue"
                                title={item.whatsapp_status === 'queued' ? 'Queued for Bot' : 'Auto-send via WA Bot'}
                                className={`h-10 px-2.5 rounded-xl border text-xs font-mono inline-flex items-center gap-1 cursor-pointer ${
                                  item.whatsapp_status === 'queued'
                                    ? 'bg-emerald-400/25 border-emerald-300/50 text-emerald-200 font-bold'
                                    : item.whatsapp_status === 'sent'
                                    ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
                                    : 'bg-white/[0.07] border-white/15 text-slate-300'
                                }`}
                              >
                                <Bot className="w-3.5 h-3.5" />
                                <span className="text-[10px]">
                                  {item.whatsapp_status === 'queued'
                                    ? 'Queued'
                                    : item.whatsapp_status === 'sent'
                                    ? 'Sent'
                                    : 'Bot'}
                                </span>
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => copyPhone(item.id, item.phone)}
                                aria-label="Copy phone number"
                                className="w-10 h-10 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/15 flex items-center justify-center cursor-pointer"
                              >
                                {copiedId === item.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5 text-slate-300" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingLead(item);
                                  setEditorOpen(true);
                                }}
                                aria-label={`Edit outcome and remarks for ${item.business_name}`}
                                className="w-10 h-10 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/35 text-amber-200 flex items-center justify-center cursor-pointer"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                              </button>
                              {confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteInquiry(item.id)}
                                  className="h-10 px-2.5 rounded-xl bg-rose-600 text-white text-[10px] font-mono font-bold cursor-pointer"
                                >
                                  Del
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`Delete ${item.business_name}`}
                                  className="w-10 h-10 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/25 text-rose-200 flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ==================== TAB 3: CLICK SIGNALS ==================== */}
            {activeTab === 'events' && (
              <div className={`rounded-3xl p-4 sm:p-5 space-y-2.5 ${GLASS_PANEL}`}>
                <h2 className="text-sm font-bold font-display">Real-Time Signals &amp; WA Replies</h2>
                <div className="space-y-2 max-h-[65dvh] overflow-y-auto pr-1">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3 rounded-2xl bg-black/25 border border-white/10 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-sky-400/15 text-sky-200 border border-sky-300/30 mr-2">
                          {ev.event_type}
                        </span>
                        <span className="text-white font-medium truncate">{ev.label || 'Tap'}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">{formatShortIst(ev.created_at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TAB 4: HIGH-SPARK QR POSTER STUDIO ==================== */}
            {activeTab === 'poster' && (
              <div className={`rounded-3xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start ${GLASS_PANEL}`}>
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-amber-300" />
                    <h2 className="text-lg font-black font-display">QR Launch Poster</h2>
                  </div>

                  <div>
                    <label htmlFor="poster-offer" className="block text-[11px] font-mono text-slate-300 mb-1">
                      Offer Banner
                    </label>
                    <input
                      id="poster-offer"
                      value={offerBadge}
                      onChange={(e) => setOfferBadge(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="poster-head" className="block text-[11px] font-mono text-slate-300 mb-1">
                      Headline
                    </label>
                    <input
                      id="poster-head"
                      value={posterHeadline}
                      onChange={(e) => setPosterHeadline(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="poster-qr" className="block text-[11px] font-mono text-slate-300 mb-1">
                        QR Link
                      </label>
                      <input
                        id="poster-qr"
                        value={posterQrUrl}
                        onChange={(e) => setPosterQrUrl(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="poster-handle" className="block text-[11px] font-mono text-slate-300 mb-1">
                        Instagram Handle
                      </label>
                      <input
                        id="poster-handle"
                        value={posterHandle}
                        onChange={(e) => setPosterHandle(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => downloadPoster('portrait')}
                      className="py-3 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>1080×1350</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadPoster('square')}
                      className="py-3 px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-mono font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>1080×1080</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 flex justify-center">
                  <canvas
                    ref={posterCanvasRef}
                    className="w-full max-w-[380px] h-auto rounded-3xl border border-white/20 shadow-2xl"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ==================== NATIVE MOBILE APP LIQUID GLASS BOTTOM DOCK ==================== */}
      {session && isAdmin && (
        <nav
          aria-label="Cockpit Mobile Navigation"
          className="md:hidden fixed bottom-2 inset-x-3 z-40 rounded-[1.75rem] px-2 py-1.5 backdrop-blur-2xl bg-[#0B1120]/85 border border-white/20 shadow-[0_14px_40px_rgba(2,6,23,0.75)]"
          style={{ paddingBottom: 'calc(0.35rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="grid grid-cols-5 items-center">
            {[
              { id: 'overview', label: 'Pulse', icon: BarChart3 },
              { id: 'calls', label: 'Calls', icon: PhoneCall, badge: stats.overdueCount },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl cursor-pointer ${
                    active ? 'text-amber-300' : 'text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-mono font-bold">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="absolute top-1 right-4 w-2 h-2 rounded-full bg-rose-500" />
                  )}
                </button>
              );
            })}

            {/* Center + Quick Log Cold Call FAB */}
            <div className="flex justify-center">
              <button
                type="button"
                aria-label="Log cold call"
                onClick={() => {
                  setEditingLead(null);
                  setEditorOpen(true);
                }}
                className="w-12 h-12 -mt-5 rounded-full bg-gradient-to-br from-amber-300 to-rose-500 text-slate-950 shadow-lg shadow-amber-400/30 flex items-center justify-center cursor-pointer active:scale-95"
              >
                <Plus className="w-6 h-6 stroke-[2.6]" />
              </button>
            </div>

            {[
              { id: 'events', label: 'Signals', icon: Activity },
              { id: 'poster', label: 'Poster', icon: QrCode },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl cursor-pointer ${
                    active ? 'text-amber-300' : 'text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-mono font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Native Accessible Modals */}
      <LeadEditorModal
        open={editorOpen}
        initialLead={editingLead}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveLead}
      />
      <BulkImportModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onImport={handleBulkImport}
      />
    </div>
  );
}
