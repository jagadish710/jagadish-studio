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
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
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
import CallSheetView from '../components/admin/CallSheetView';
import WhatsAppStudio from '../components/admin/WhatsAppStudio';
import ClientVaultView from '../components/admin/ClientVaultView';
import {
  BulkImportModal,
  LeadEditorModal,
  MINDSET_OPTIONS,
  PIPELINE_STATUSES,
} from '../components/admin/LeadModal';

const GLASS_PANEL =
  'backdrop-blur-2xl bg-white/[0.07] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_20px_50px_rgba(2,6,23,0.52)]';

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

export default function AdminPage({ onBackToSite }) {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState('overview'); // overview | callsheet | inquiries | whatsapp | vault | events | poster
  const [inquiries, setInquiries] = useState([]);
  const [callSheet, setCallSheet] = useState([]);
  const [clientAccounts, setClientAccounts] = useState([]);
  const [events, setEvents] = useState([]);
  const [dailyTarget, setDailyTarget] = useState(40);
  const [waBotUrl, setWaBotUrl] = useState('http://localhost:5000');
  const [renderNowMs, setRenderNowMs] = useState(() => Date.now());
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  // Inbound filter controls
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
      const [inqRes, callRes, vaultRes, evRes, setRes] = await Promise.all([
        client.from('inquiries').select('*').order('created_at', { ascending: false }).limit(250),
        client.from('call_sheet').select('*').order('score', { ascending: false }).order('created_at', { ascending: false }).limit(600),
        client.from('client_accounts').select('*').order('created_at', { ascending: false }).limit(200),
        client.from('lead_events').select('*').order('created_at', { ascending: false }).limit(250),
        client.from('studio_settings').select('daily_call_target, wa_bot_url').eq('id', 'default').maybeSingle(),
      ]);
      if (inqRes.error) throw inqRes.error;
      if (callRes.error) throw callRes.error;
      if (vaultRes.error) throw vaultRes.error;
      if (evRes.error) throw evRes.error;
      setInquiries(inqRes.data || []);
      setCallSheet(callRes.data || []);
      setClientAccounts(vaultRes.data || []);
      setEvents(evRes.data || []);
      setRenderNowMs(Date.now());
      if (setRes.data?.daily_call_target) setDailyTarget(setRes.data.daily_call_target);
      if (setRes.data?.wa_bot_url) setWaBotUrl(setRes.data.wa_bot_url);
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
    setCallSheet([]);
    setClientAccounts([]);
    setEvents([]);
  };

  const updateDailyTarget = async (nextGoal) => {
    const clamped = Math.max(10, Math.min(200, Number(nextGoal) || 40));
    setDailyTarget(clamped);
    const client = await getSupabaseClient();
    if (!client) return;
    await client.from('studio_settings').upsert({ id: 'default', daily_call_target: clamped });
  };

  const updateWaBotUrl = async (nextUrl) => {
    const cleaned = String(nextUrl || '').trim().replace(/\/+$/, '') || 'http://localhost:5000';
    setWaBotUrl(cleaned);
    const client = await getSupabaseClient();
    if (!client) return;
    await client.from('studio_settings').upsert({ id: 'default', wa_bot_url: cleaned });
  };

  const handleClearAllQueued = async () => {
    const queuedInqIds = inquiries.filter((r) => r.whatsapp_status === 'queued').map((r) => r.id);
    const queuedCallIds = callSheet.filter((r) => r.whatsapp_status === 'queued').map((r) => r.id);
    setInquiries((prev) => prev.map((r) => (r.whatsapp_status === 'queued' ? { ...r, whatsapp_status: 'none' } : r)));
    setCallSheet((prev) => prev.map((r) => (r.whatsapp_status === 'queued' ? { ...r, whatsapp_status: 'none' } : r)));
    const client = await getSupabaseClient();
    if (!client) return;
    await Promise.all([
      queuedInqIds.length > 0
        ? client.from('inquiries').update({ whatsapp_status: 'none' }).in('id', queuedInqIds)
        : Promise.resolve(),
      queuedCallIds.length > 0
        ? client.from('call_sheet').update({ whatsapp_status: 'none' }).in('id', queuedCallIds)
        : Promise.resolve(),
    ]);
  };

  const handleDialAndLogCall = async (item, table = 'call_sheet') => {
    const client = await getSupabaseClient();
    const nowIso = new Date().toISOString();
    const nextCalls = (item.call_count || 0) + 1;
    const statusKey = table === 'call_sheet' ? 'call_status' : 'status';
    const currentStage = item[statusKey];
    const nextStage = ['new', 'pending'].includes(currentStage) ? 'contacted' : currentStage;

    const patch = { call_count: nextCalls, last_called_at: nowIso, [statusKey]: nextStage };
    if (table === 'call_sheet') {
      setCallSheet((prev) => prev.map((r) => (r.id === item.id ? { ...r, ...patch } : r)));
    } else {
      setInquiries((prev) => prev.map((r) => (r.id === item.id ? { ...r, ...patch } : r)));
    }
    if (client) await client.from(table).update(patch).eq('id', item.id);
  };

  const handleUpdateWhatsAppRow = async (table, id, patch) => {
    const client = await getSupabaseClient();
    if (table === 'call_sheet') {
      setCallSheet((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    } else {
      setInquiries((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    }
    if (client) await client.from(table).update(patch).eq('id', id);
  };

  const handleQueueBot = async (item, table = 'call_sheet') => {
    const nextWa = item.whatsapp_status === 'queued' ? 'none' : 'queued';
    await handleUpdateWhatsAppRow(table, item.id, { whatsapp_status: nextWa });
  };

  const handleSaveLead = async (payload) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const nowIso = new Date().toISOString();
    const isCallSheet = payload._table === 'call_sheet';

    if (payload.id) {
      const sourceArr = isCallSheet ? callSheet : inquiries;
      const existing = sourceArr.find((r) => r.id === payload.id);
      const patch = isCallSheet
        ? {
            name: payload.name,
            phone: payload.phone,
            city: payload.city,
            niche: payload.scope,
            call_status: payload.stage,
            mindset: payload.mindset,
            remarks: payload.remarks,
            follow_up_at: payload.follow_up_at,
            whatsapp_status: payload.whatsapp_status,
            whatsapp_queued_message: payload.whatsapp_queued_message,
            deal_value_inr: payload.deal_value_inr,
            ...(payload.logCallNow ? { call_count: (existing?.call_count || 0) + 1, last_called_at: nowIso } : {}),
          }
        : {
            business_name: payload.name,
            phone: payload.phone,
            city: payload.city,
            industry: payload.scope,
            status: payload.stage,
            mindset: payload.mindset,
            remarks: payload.remarks,
            follow_up_at: payload.follow_up_at,
            whatsapp_status: payload.whatsapp_status,
            whatsapp_queued_message: payload.whatsapp_queued_message,
            deal_value_inr: payload.deal_value_inr,
            ...(payload.logCallNow ? { call_count: (existing?.call_count || 0) + 1, last_called_at: nowIso } : {}),
          };

      const { data, error } = await client.from(payload._table).update(patch).eq('id', payload.id).select('*').single();
      if (!error && data) {
        if (isCallSheet) setCallSheet((prev) => prev.map((r) => (r.id === payload.id ? data : r)));
        else setInquiries((prev) => prev.map((r) => (r.id === payload.id ? data : r)));
      }
    } else {
      const row = {
        cid: `manual|${Date.now()}|${payload.phone}`,
        name: payload.name,
        phone: payload.phone,
        city: payload.city,
        niche: payload.scope,
        qualification: 'qualified',
        website_status: 'NO_WEBSITE',
        website_note: 'Logged manually from dialer',
        score: 80,
        call_status: payload.stage === 'new' ? 'pending' : payload.stage,
        mindset: payload.mindset,
        remarks: payload.remarks,
        follow_up_at: payload.follow_up_at,
        whatsapp_status: payload.whatsapp_status,
        whatsapp_queued_message: payload.whatsapp_queued_message,
        deal_value_inr: payload.deal_value_inr,
        call_count: payload.logCallNow ? 1 : 0,
        last_called_at: payload.logCallNow ? nowIso : null,
      };
      const { data, error } = await client.from('call_sheet').insert(row).select('*').single();
      if (!error && data) setCallSheet((prev) => [data, ...prev]);
    }
  };

  const handleBulkImport = async (rows) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const { data, error } = await client
      .from('call_sheet')
      .upsert(rows, { onConflict: 'cid', ignoreDuplicates: true })
      .select('*');
    if (!error && Array.isArray(data)) {
      setCallSheet((prev) => [...data, ...prev]);
    }
  };

  const handleRunScraper = async (params) => {
    const client = await getSupabaseClient();
    if (!client) throw new Error('Supabase client missing');
    const { data: sessionData } = await client.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw new Error('Re-sign in required');

    const baseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '');
    const res = await fetch(`${baseUrl}/functions/v1/scrape-leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params || {}),
    });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error || `HTTP ${res.status}`);
    await loadDashboardData();
    return out;
  };

  const handleDeleteRow = async (table, id) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const { error } = await client.from(table).delete().eq('id', id);
    if (!error) {
      if (table === 'call_sheet') setCallSheet((prev) => prev.filter((r) => r.id !== id));
      else if (table === 'inquiries') setInquiries((prev) => prev.filter((r) => r.id !== id));
      else if (table === 'client_accounts') setClientAccounts((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteId(null);
    }
  };

  const handleSaveClientAccount = async (payload) => {
    const client = await getSupabaseClient();
    if (!client) return;
    const { id, ...fields } = payload;
    if (id) {
      const { data, error } = await client.from('client_accounts').update(fields).eq('id', id).select('*').single();
      if (!error && data) setClientAccounts((prev) => prev.map((r) => (r.id === id ? data : r)));
    } else {
      const { data, error } = await client.from('client_accounts').insert(fields).select('*').single();
      if (!error && data) setClientAccounts((prev) => [data, ...prev]);
    }
  };

  const copyPhone = (id, phone) => {
    navigator.clipboard?.writeText(phone || '');
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const exportInboundCsv = () => {
    const cols = ['id', 'business_name', 'phone', 'industry', 'status', 'mindset', 'remarks', 'follow_up_at', 'source', 'created_at'];
    const lines = inquiries.map((r) => cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','));
    const blob = new Blob([[cols.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merqurie-inbound-${istDateKey()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const today = istDateKey(new Date(renderNowMs).toISOString());
    const combined = [
      ...inquiries.map((r) => ({ ...r, _table: 'inquiries', _name: r.business_name, _stage: r.status })),
      ...callSheet.map((r) => ({ ...r, _table: 'call_sheet', _name: r.name, _stage: r.call_status })),
    ];

    let callsToday = 0;
    const counts = { contacted: 0, qualified: 0, idle: 0, won: 0, dropped: 0 };
    const dueReminders = [];
    let wonRevenue = 0;

    combined.forEach((r) => {
      if (r.last_called_at && istDateKey(r.last_called_at) === today) callsToday += 1;
      if (Object.hasOwn(counts, r._stage)) counts[r._stage] += 1;
      if (r._stage === 'won' && r.deal_value_inr) wonRevenue += Number(r.deal_value_inr);
      if (r.follow_up_at && !['won', 'dropped', 'archived'].includes(r._stage)) {
        dueReminders.push({
          ...r,
          isOverdue: new Date(r.follow_up_at).getTime() <= renderNowMs,
        });
      }
    });
    dueReminders.sort((a, b) => new Date(a.follow_up_at) - new Date(b.follow_up_at));

    const days = [];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(renderNowMs);
      dt.setDate(dt.getDate() - d);
      const dayKey = istDateKey(dt.toISOString());
      const label = dt.toLocaleDateString('en-IN', { weekday: 'short' });
      const dayCalls = combined.filter((i) => i.last_called_at && istDateKey(i.last_called_at) === dayKey).length;
      const dayEv = events.filter((e) => e.created_at && istDateKey(e.created_at) === dayKey).length;
      days.push({ label, score: dayCalls * 3 + dayEv, dayCalls, dayEv });
    }
    const maxDay = Math.max(1, ...days.map((d) => d.score));

    return {
      callsToday,
      counts,
      wonRevenue,
      dueReminders: dueReminders.slice(0, 8),
      overdueCount: dueReminders.filter((r) => r.isOverdue).length,
      waQueued: combined.filter((i) => i.whatsapp_status === 'queued').length,
      waTaps: events.filter((e) => (e.event_type || '').includes('whatsapp')).length,
      qualSheetCount: callSheet.filter((c) => c.qualification === 'qualified').length,
      days,
      maxDay,
    };
  }, [inquiries, callSheet, events, renderNowMs]);

  const inboundStageCounts = useMemo(() => {
    const counts = { all: inquiries.length, new: 0, contacted: 0, qualified: 0, idle: 0, won: 0, dropped: 0 };
    const q = searchTerm.trim().toLowerCase();
    let matchedAll = 0;
    inquiries.forEach((item) => {
      const ok = !q || (
        item.business_name?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.remarks?.toLowerCase().includes(q) ||
        item.industry?.toLowerCase().includes(q)
      );
      if (!ok) return;
      matchedAll += 1;
      if (Object.hasOwn(counts, item.status)) counts[item.status] += 1;
    });
    counts.all = matchedAll;
    return counts;
  }, [inquiries, searchTerm]);

  const filteredInquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.business_name?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.remarks?.toLowerCase().includes(q) ||
        item.industry?.toLowerCase().includes(q)
      );
    });
  }, [inquiries, searchTerm, statusFilter]);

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

  const navItems = [
    { id: 'overview', label: 'Overview Pulse', short: 'Pulse', icon: BarChart3 },
    { id: 'callsheet', label: 'Call Sheet & Scraper', short: 'Calls', icon: PhoneCall, badge: stats.qualSheetCount },
    { id: 'inquiries', label: 'Inbound Leads', short: 'Inbound', icon: Inbox, badge: inquiries.length },
    { id: 'whatsapp', label: 'WhatsApp Studio', short: 'WhatsApp', icon: MessageCircle, green: true, badge: stats.waQueued },
    { id: 'vault', label: 'Client Accounts Vault', short: 'Vault', icon: KeyRound, badge: clientAccounts.length },
    { id: 'events', label: 'Click Signals', short: 'Signals', icon: Activity },
    { id: 'poster', label: 'QR Poster Studio', short: 'Poster', icon: QrCode },
  ];

  const activeNavObj = navItems.find((n) => n.id === activeTab) || navItems[0];

  return (
    <div className="min-h-[100dvh] bg-[#050814] text-white relative overflow-x-clip">
      {/* Ambient Liquid Glass Glows */}
      <div aria-hidden="true" className="pointer-events-none fixed -top-32 right-0 w-[500px] h-[500px] rounded-full bg-indigo-600/18 blur-[140px]" />
      <div aria-hidden="true" className="pointer-events-none fixed bottom-0 left-0 w-[460px] h-[460px] rounded-full bg-rose-600/14 blur-[140px]" />

      {checkingAuth ? (
        <div className="min-h-[100dvh] flex items-center justify-center p-4">
          <div className={`px-6 py-4 rounded-2xl font-mono text-xs text-slate-200 ${GLASS_PANEL}`}>
            Checking secure session...
          </div>
        </div>
      ) : !session ? (
        /* ================= 1. LOGIN GATE ================= */
        <div className="max-w-md mx-auto pt-12 sm:pt-20 px-4 relative z-10">
          <div className={`rounded-[2rem] p-6 sm:p-8 space-y-5 ${GLASS_PANEL}`}>
            {onBackToSite && (
              <button type="button" onClick={onBackToSite} className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-white cursor-pointer">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>merqurie.com</span>
              </button>
            )}
            <div className="space-y-2 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white/[0.12] border border-white/25 flex items-center justify-center">
                <Lock className="w-6 h-6 text-amber-300" />
              </div>
              <h1 className="text-2xl font-black font-display tracking-tight">Merqurie Cockpit</h1>
              <p className="text-xs text-slate-300">Private Studio Workspace</p>
            </div>
            {!isSupabaseConfigured && (
              <div role="alert" className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">Missing Supabase env vars.</div>
            )}
            {authError && (
              <div role="alert" className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">{authError}</div>
            )}
            <form onSubmit={handleSignIn} className="space-y-3.5">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-mono text-slate-200 mb-1">Email</label>
                <input id="admin-email" name="email" type="email" autoComplete="username" spellCheck={false} enterKeyHint="next" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jkversatile710@gmail.com" className="w-full px-4 py-3 min-h-[48px] rounded-xl bg-white/[0.08] border border-white/20 text-white placeholder:text-slate-400 text-base" />
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-xs font-mono text-slate-200 mb-1">Password</label>
                <div className="relative">
                  <input id="admin-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" enterKeyHint="done" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-3 pr-12 min-h-[48px] rounded-xl bg-white/[0.08] border border-white/20 text-white placeholder:text-slate-400 text-base" />
                  <button type="button" aria-pressed={showPassword} aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((prev) => !prev)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center text-slate-300 hover:text-white cursor-pointer">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={signingIn} className="w-full py-3.5 min-h-[48px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs uppercase tracking-wider cursor-pointer">
                {signingIn ? 'Opening...' : 'Unlock Cockpit'}
              </button>
            </form>
          </div>
        </div>
      ) : !isAdmin ? (
        <div className="max-w-md mx-auto pt-20 px-4">
          <div className={`rounded-3xl p-6 text-center space-y-4 ${GLASS_PANEL}`}>
            <ShieldCheck className="w-10 h-10 text-amber-300 mx-auto" />
            <h1 className="text-lg font-bold font-display">Admin Claim Required</h1>
            <p className="text-xs text-slate-300">{session.user.email} is not marked as admin.</p>
            <button type="button" onClick={handleSignOut} className="px-5 py-2.5 rounded-xl bg-white/15 text-xs font-mono font-bold cursor-pointer">Sign Out</button>
          </div>
        </div>
      ) : (
        /* ================= 2. DUAL LAYOUT: ENTERPRISE SAAS DESKTOP + MINIMALIST MOBILE APP ================= */
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 lg:py-5 pb-28 lg:pb-8 flex flex-col lg:flex-row gap-5 relative z-10">
          {/* LEFT SAAS SIDEBAR (Desktop Only >= lg) */}
          <aside className={`hidden lg:flex lg:flex-col lg:w-[258px] shrink-0 rounded-3xl p-4 sticky top-5 h-[calc(100dvh-2.5rem)] justify-between ${GLASS_PANEL}`}>
            <div className="space-y-5 overflow-y-auto no-scrollbar">
              {/* Brand */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 to-rose-500 text-slate-950 flex items-center justify-center shadow-lg">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display font-black text-base leading-none">MERQURIE OS</div>
                    <div className="text-[10px] font-mono text-emerald-300 mt-1 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>LIVE SUPABASE</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar 40-Call Mini Tracker */}
              <div className="p-3.5 rounded-2xl bg-black/30 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">Daily Call Goal</span>
                  <span className="text-amber-300 font-bold tabular-nums">{stats.callsToday} / {dailyTarget}</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all" style={{ width: `${progressPct}%` }} />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{progressPct}% hit</span>
                  {stats.overdueCount > 0 && <span className="text-rose-300 font-bold">{stats.overdueCount} due ⏰</span>}
                </div>
              </div>

              {/* Primary SaaS Navigation */}
              <nav aria-label="Desktop Cockpit Navigation" className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full px-3 py-2.5 rounded-xl text-xs font-mono font-semibold flex items-center justify-between gap-2 transition cursor-pointer ${
                        active
                          ? item.green
                            ? 'bg-[#00A884] text-[#051410] font-black shadow-lg'
                            : 'bg-white text-slate-950 font-black shadow-sm'
                          : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${item.green && !active ? 'text-[#25D366]' : ''}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                            active
                              ? 'bg-black/15 text-current'
                              : item.green
                              ? 'bg-[#005C4B] text-[#25D366]'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar Account Footer */}
            <div className="pt-3 border-t border-white/15 space-y-2.5">
              <p className="text-[11px] font-mono text-slate-400 truncate px-1">{session.user.email}</p>
              <div className="grid grid-cols-3 gap-1.5">
                <button type="button" onClick={loadDashboardData} title="Sync DB" className="py-2 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer">
                  <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
                </button>
                {onBackToSite && (
                  <button type="button" onClick={onBackToSite} title="Public Website" className="py-2 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                )}
                <button type="button" onClick={handleSignOut} title="Sign Out" className="py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 flex items-center justify-center cursor-pointer">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN WORKSPACE */}
          <div className="flex-1 min-w-0 space-y-4">
            {/* Desktop SaaS Top Action Header (>= lg) */}
            <header className={`hidden lg:flex rounded-2xl px-5 py-3.5 items-center justify-between gap-4 ${GLASS_PANEL}`}>
              <div>
                <h1 className="text-xl font-black font-display tracking-tight">{activeNavObj.label}</h1>
                <p className="text-xs text-slate-300 font-mono">
                  {stats.qualSheetCount} ready calls · {stats.counts.won} won deals · {clientAccounts.length} client accounts
                </p>
              </div>
              <div className="flex items-center gap-2">
                {stats.overdueCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('callsheet')}
                    className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>{stats.overdueCount} Follow-Ups Due</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingLead(null);
                    setEditorOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-mono font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Call</span>
                </button>
              </div>
            </header>

            {/* Mobile Compact Sticky App Header (< lg) */}
            <div className="lg:hidden sticky top-2 z-30 space-y-2">
              <header className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 ${GLASS_PANEL}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-300 to-rose-500 text-slate-950 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display font-black text-sm truncate">{activeNavObj.short}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    </div>
                    <p className="text-[10px] font-mono text-slate-300 tabular-nums">
                      {stats.callsToday}/{dailyTarget} calls · {stats.counts.won} won
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={loadDashboardData} aria-label="Refresh" className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer">
                    <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
                  </button>
                  {onBackToSite && (
                    <button type="button" onClick={onBackToSite} aria-label="Public Site" className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}
                  <button type="button" onClick={handleSignOut} aria-label="Lock" className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-200 flex items-center justify-center cursor-pointer">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {/* Single-row Mobile Quick Sub-Switcher for extra sections */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-0.5">
                {navItems.map((it) => {
                  const active = activeTab === it.id;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => setActiveTab(it.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold whitespace-nowrap border cursor-pointer ${
                        active
                          ? it.green
                            ? 'bg-[#00A884] text-[#051410] border-[#00A884]'
                            : 'bg-white text-slate-950 border-white'
                          : 'bg-black/45 text-slate-300 border-white/15'
                      }`}
                    >
                      {it.short}
                    </button>
                  );
                })}
              </div>
            </div>

            {dataError && (
              <div role="alert" className="p-3 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-100">
                {dataError}
              </div>
            )}

            {/* ==================== TAB 1: OVERVIEW PULSE ==================== */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Call Goal Ring Card */}
                  <div className={`lg:col-span-5 rounded-3xl p-4 sm:p-5 flex items-center gap-4 ${GLASS_PANEL}`}>
                    <div className="relative w-24 h-24 shrink-0">
                      <svg viewBox="0 0 92 92" className="w-full h-full -rotate-90">
                        <circle cx="46" cy="46" r="38" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                        <circle cx="46" cy="46" r="38" fill="none" stroke="#FACC15" strokeWidth="8" strokeLinecap="round" strokeDasharray={ringCircumference} strokeDashoffset={ringOffset} className="transition-all duration-500" />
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
                          <span>Today&apos;s Calls</span>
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
                          onClick={() => setActiveTab('callsheet')}
                          className="ml-auto px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-mono font-black cursor-pointer"
                        >
                          Open Sheet →
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Pipeline Breakdown Grid */}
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
                        onClick={() => setActiveTab('callsheet')}
                        className="p-2.5 rounded-2xl bg-black/25 hover:bg-white/10 border border-white/10 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <strong className={`text-xl sm:text-2xl font-black font-display tabular-nums ${tile.tone}`}>{tile.val}</strong>
                        <span className="text-[10px] font-mono text-slate-300 truncate">{tile.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* SaaS Extended Metrics Row on Desktop */}
                <div className="hidden lg:grid lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Scraped Qualified Sheet', val: stats.qualSheetCount, sub: 'Ready to call & filter', tone: 'text-amber-300', click: () => setActiveTab('callsheet') },
                    { label: 'Website Enquiries', val: inquiries.length, sub: 'From merqurie.com forms', tone: 'text-sky-300', click: () => setActiveTab('inquiries') },
                    { label: 'WhatsApp Follow-Ups Queued', val: stats.waQueued, sub: `${stats.waTaps} direct WA taps logged`, tone: 'text-[#25D366]', click: () => setActiveTab('whatsapp') },
                    { label: 'Delivered Accounts Tracked', val: clientAccounts.length, sub: stats.wonRevenue ? `₹${stats.wonRevenue.toLocaleString('en-IN')} closed` : 'Vercel & Supabase vault', tone: 'text-emerald-300', click: () => setActiveTab('vault') },
                  ].map((box) => (
                    <button key={box.label} type="button" onClick={box.click} className={`text-left rounded-3xl p-4 hover:bg-white/[0.11] transition cursor-pointer ${GLASS_PANEL}`}>
                      <div className="text-[11px] font-mono text-slate-300 uppercase">{box.label}</div>
                      <div className={`text-3xl font-black font-display mt-1 ${box.tone}`}>{box.val}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{box.sub}</div>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className={`lg:col-span-6 rounded-3xl p-4 sm:p-5 space-y-3 ${GLASS_PANEL}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold font-display inline-flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-amber-300" />
                        <span>Follow-Up Reminders</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-300">Telegram Alerts</span>
                    </div>

                    {stats.dueReminders.length === 0 ? (
                      <p className="text-xs text-slate-400 py-5 text-center">No follow-ups scheduled yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {stats.dueReminders.map((r) => {
                          const digits = (r.mobile_10d ? `91${r.mobile_10d}` : r.phone || '').replace(/[^\d]/g, '');
                          return (
                            <div key={`${r._table}-${r.id}`} className={`p-3 rounded-2xl flex items-center justify-between gap-2 border ${r.isOverdue ? 'bg-rose-500/15 border-rose-400/40' : 'bg-black/25 border-white/10'}`}>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <strong className="text-xs font-bold truncate">{r._name}</strong>
                                  <span>{MINDSET_MAP[r.mindset]?.emoji || ''}</span>
                                </div>
                                <p className="text-[10px] font-mono text-amber-300">{r.isOverdue ? 'DUE • ' : ''}{formatShortIst(r.follow_up_at)}</p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {digits.length >= 7 && (
                                  <a href={`tel:${digits}`} onClick={() => handleDialAndLogCall(r, r._table)} aria-label={`Call ${r._name}`} className="w-9 h-9 rounded-xl bg-sky-500/25 border border-sky-400/40 flex items-center justify-center">
                                    <Phone className="w-3.5 h-3.5 text-sky-200" />
                                  </a>
                                )}
                                <button type="button" onClick={() => { setEditingLead({ ...r, _table: r._table }); setEditorOpen(true); }} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer">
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
                        <span>7-Day Outreach &amp; Traffic</span>
                      </span>
                      <span className="text-[10px] font-mono text-emerald-300">{stats.waTaps} WA clicks</span>
                    </div>
                    <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
                      {stats.days.map((d) => {
                        const pct = Math.max(10, Math.round((d.score / stats.maxDay) * 100));
                        return (
                          <div key={d.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                            <span className="text-[10px] font-mono text-slate-300 tabular-nums">{d.dayCalls}</span>
                            <div className="w-full max-w-[34px] bg-white/[0.07] rounded-xl h-24 flex items-end p-1 border border-white/10">
                              <div className="w-full rounded-lg bg-gradient-to-t from-rose-500 via-amber-400 to-emerald-300" style={{ height: `${pct}%` }} />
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

            {/* ==================== TAB 2: CALL SHEET & CLOUD SCRAPER ==================== */}
            {activeTab === 'callsheet' && (
              <CallSheetView
                callSheet={callSheet}
                renderNowMs={renderNowMs}
                onDialCall={(item) => handleDialAndLogCall(item, 'call_sheet')}
                onQueueBot={(item) => handleQueueBot(item, 'call_sheet')}
                onEditLead={(item) => {
                  setEditingLead({ ...item, _table: 'call_sheet' });
                  setEditorOpen(true);
                }}
                onDeleteLead={(id) => handleDeleteRow('call_sheet', id)}
                onOpenBulkImport={() => setBulkOpen(true)}
                onRunScraper={handleRunScraper}
              />
            )}

            {/* ==================== TAB 3: INBOUND WEBSITE LEADS ==================== */}
            {activeTab === 'inquiries' && (
              <div className={`rounded-3xl p-4 sm:p-5 space-y-4 ${GLASS_PANEL}`}>
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search website enquiries..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white" />
                  </div>
                  <div role="group" aria-label="Filter inbound enquiries by status" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'new', label: 'New' },
                      { id: 'contacted', label: 'Contacted' },
                      { id: 'qualified', label: 'Qualified' },
                      { id: 'idle', label: 'Idle' },
                      { id: 'won', label: 'Won' },
                      { id: 'dropped', label: 'Dropped' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        aria-pressed={statusFilter === st.id}
                        onClick={() => setStatusFilter(st.id)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-mono font-bold whitespace-nowrap border cursor-pointer ${
                          statusFilter === st.id
                            ? 'bg-white text-slate-950 border-white'
                            : 'bg-white/[0.06] text-slate-300 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        {st.label} ({inboundStageCounts[st.id] ?? 0})
                      </button>
                    ))}
                    <button type="button" onClick={exportInboundCsv} className="px-3 py-1.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 inline-flex items-center gap-1 cursor-pointer shrink-0">
                      <Download className="w-3 h-3" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                {filteredInquiries.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-300">No website enquiries match this filter.</p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredInquiries.map((item) => {
                      const cleanDigits = (item.phone || '').replace(/[^\d]/g, '');
                      const statusObj = STATUS_MAP[item.status] || STATUS_MAP.new;
                      const mindObj = MINDSET_MAP[item.mindset];
                      return (
                        <article key={item.id} className="p-4 rounded-2xl bg-black/25 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <strong className="text-sm sm:text-base font-bold font-display">{item.business_name}</strong>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase ${statusObj.tone}`}>{statusObj.label}</span>
                              {mindObj && mindObj.id !== 'neutral' && <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/10">{mindObj.emoji} {mindObj.label}</span>}
                              {item.whatsapp_status === 'queued' && (
                                <button
                                  type="button"
                                  onClick={() => handleQueueBot(item, 'inquiries')}
                                  title="Click to cancel WhatsApp queue"
                                  className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 hover:bg-rose-500/30 text-emerald-200 hover:text-rose-200 border border-emerald-400/40 hover:border-rose-400/50 cursor-pointer"
                                >
                                  WA Queued ×
                                </button>
                              )}
                              <span className="text-[11px] font-mono text-slate-400">{formatShortIst(item.created_at)}</span>
                            </div>
                            <p className="text-xs text-slate-300 font-mono">
                              {item.phone} · {item.industry} · via {item.source}
                            </p>
                            {(item.remarks || item.notes) && <p className="text-xs text-slate-200">{item.remarks || item.notes}</p>}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {cleanDigits.length >= 7 && (
                              <>
                                <a href={`tel:${cleanDigits}`} onClick={() => handleDialAndLogCall(item, 'inquiries')} className="p-2.5 rounded-xl bg-sky-500/20 border border-sky-400/35 text-sky-200"><Phone className="w-4 h-4" /></a>
                                <a href={`https://wa.me/${cleanDigits}`} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl bg-[#16A34A] text-white"><WhatsAppIcon className="w-4 h-4 fill-white" /></a>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => handleQueueBot(item, 'inquiries')}
                              title={item.whatsapp_status === 'queued' ? 'Cancel WhatsApp Queue' : 'Queue WhatsApp Bot'}
                              aria-label={item.whatsapp_status === 'queued' ? `Cancel WhatsApp queue for ${item.business_name}` : `Queue WhatsApp bot for ${item.business_name}`}
                              className={`p-2.5 rounded-xl border cursor-pointer ${item.whatsapp_status === 'queued' ? 'bg-emerald-400/25 border-emerald-300 text-emerald-200' : 'bg-white/10 border-white/15 text-slate-300'}`}
                            >
                              <Bot className="w-4 h-4" />
                            </button>
                            <button type="button" onClick={() => copyPhone(item.id, item.phone)} className="p-2.5 rounded-xl bg-white/10 border border-white/15 cursor-pointer">{copiedId === item.id ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}</button>
                            <button type="button" onClick={() => { setEditingLead({ ...item, _table: 'inquiries' }); setEditorOpen(true); }} className="p-2.5 rounded-xl bg-amber-400/20 border border-amber-300/35 text-amber-200 cursor-pointer"><SlidersHorizontal className="w-4 h-4" /></button>
                            {confirmDeleteId === item.id ? (
                              <button type="button" onClick={() => handleDeleteRow('inquiries', item.id)} className="px-2.5 py-2 rounded-xl bg-rose-600 text-xs font-mono font-bold cursor-pointer">Del</button>
                            ) : (
                              <button type="button" onClick={() => setConfirmDeleteId(item.id)} className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/25 text-rose-200 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ==================== TAB 4: DEDICATED WHATSAPP NATIVE THEME STUDIO ==================== */}
            {activeTab === 'whatsapp' && (
              <WhatsAppStudio
                inquiries={inquiries}
                callSheet={callSheet}
                waBotUrl={waBotUrl}
                onSaveWaBotUrl={updateWaBotUrl}
                onUpdateWhatsAppRow={handleUpdateWhatsAppRow}
                onClearAllQueued={handleClearAllQueued}
              />
            )}

            {/* ==================== TAB 5: CLIENT ACCOUNTS VAULT ==================== */}
            {activeTab === 'vault' && (
              <ClientVaultView
                clients={clientAccounts}
                onSaveClient={handleSaveClientAccount}
                onDeleteClient={(id) => handleDeleteRow('client_accounts', id)}
              />
            )}

            {/* ==================== TAB 6: CLICK SIGNALS ==================== */}
            {activeTab === 'events' && (
              <div className={`rounded-3xl p-4 sm:p-5 space-y-3 ${GLASS_PANEL}`}>
                <h2 className="text-sm sm:text-base font-bold font-display">Real-Time Signals &amp; WhatsApp Replies</h2>
                <div className="space-y-2 max-h-[68dvh] overflow-y-auto pr-1">
                  {events.map((ev) => (
                    <div key={ev.id} className="p-3 rounded-2xl bg-black/25 border border-white/10 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-sky-400/15 text-sky-200 border border-sky-300/30 mr-2">{ev.event_type}</span>
                        <span className="text-white font-medium">{ev.label || 'Interaction'}</span>
                        {ev.source && <span className="font-mono text-slate-400 ml-2">via {ev.source}</span>}
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">{formatShortIst(ev.created_at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TAB 7: QR POSTER STUDIO ==================== */}
            {activeTab === 'poster' && (
              <div className={`rounded-3xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start ${GLASS_PANEL}`}>
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-amber-300" />
                    <h2 className="text-lg font-black font-display">QR Launch Poster</h2>
                  </div>
                  <div>
                    <label htmlFor="poster-offer" className="block text-[11px] font-mono text-slate-300 mb-1">Offer Banner</label>
                    <input id="poster-offer" value={offerBadge} onChange={(e) => setOfferBadge(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white" />
                  </div>
                  <div>
                    <label htmlFor="poster-head" className="block text-[11px] font-mono text-slate-300 mb-1">Headline</label>
                    <input id="poster-head" value={posterHeadline} onChange={(e) => setPosterHeadline(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="poster-qr" className="block text-[11px] font-mono text-slate-300 mb-1">QR Link</label>
                      <input id="poster-qr" value={posterQrUrl} onChange={(e) => setPosterQrUrl(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white" />
                    </div>
                    <div>
                      <label htmlFor="poster-handle" className="block text-[11px] font-mono text-slate-300 mb-1">Instagram Handle</label>
                      <input id="poster-handle" value={posterHandle} onChange={(e) => setPosterHandle(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button type="button" onClick={() => downloadPoster('portrait')} className="py-3 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer">
                      <Download className="w-4 h-4" />
                      <span>1080×1350</span>
                    </button>
                    <button type="button" onClick={() => downloadPoster('square')} className="py-3 px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-mono font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer">
                      <Download className="w-4 h-4" />
                      <span>1080×1080</span>
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-7 flex justify-center">
                  <canvas ref={posterCanvasRef} className="w-full max-w-[380px] h-auto rounded-3xl border border-white/20 shadow-2xl" />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MINIMALIST MOBILE LIQUID GLASS BOTTOM APP DOCK (< lg) */}
      {session && isAdmin && (
        <nav
          aria-label="Cockpit Mobile Navigation"
          className="lg:hidden fixed bottom-2 inset-x-3 z-40 rounded-[1.75rem] px-2 py-1.5 backdrop-blur-2xl bg-[#0B1120]/88 border border-white/20 shadow-[0_14px_40px_rgba(2,6,23,0.75)]"
          style={{ paddingBottom: 'calc(0.35rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="grid grid-cols-5 items-center">
            {[
              { id: 'overview', label: 'Pulse', icon: BarChart3 },
              { id: 'callsheet', label: 'Calls', icon: PhoneCall, badge: stats.overdueCount },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button key={item.id} type="button" onClick={() => setActiveTab(item.id)} className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl cursor-pointer ${active ? 'text-amber-300' : 'text-slate-400'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-mono font-bold">{item.label}</span>
                  {item.badge > 0 && <span className="absolute top-1 right-4 w-2 h-2 rounded-full bg-rose-500" />}
                </button>
              );
            })}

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
              { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, green: true },
              { id: 'vault', label: 'Vault', icon: KeyRound },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button key={item.id} type="button" onClick={() => setActiveTab(item.id)} className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl cursor-pointer ${active ? (item.green ? 'text-[#25D366]' : 'text-amber-300') : 'text-slate-400'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-mono font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Accessible Native Dialogs */}
      <LeadEditorModal open={editorOpen} initialLead={editingLead} onClose={() => setEditorOpen(false)} onSave={handleSaveLead} />
      <BulkImportModal open={bulkOpen} onClose={() => setBulkOpen(false)} onImport={handleBulkImport} />
    </div>
  );
}
