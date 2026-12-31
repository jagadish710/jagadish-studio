import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Check,
  CheckCheck,
  ExternalLink,
  MessageCircle,
  QrCode,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import WhatsAppIcon from '../WhatsAppIcon';

const BAILEYS_BASE = 'http://localhost:5000';

function cleanDigits(phone) {
  let d = String(phone || '').replace(/[^\d]/g, '');
  if (d.startsWith('0') && d.length >= 11) d = d.slice(1);
  if (d.length === 10 && /^[6-9]/.test(d)) d = '91' + d;
  return d;
}

function defaultFollowupCopy(item) {
  const name = item.business_name || item.name || 'Sir / Madam';
  const scope = item.industry || item.niche || 'business website & digital system';
  if (item.whatsapp_queued_message?.trim()) return item.whatsapp_queued_message;
  if (item.website_status === 'NO_WEBSITE') {
    return `Hi ${name}! I saw your Google Maps listing${item.city ? ` in ${item.city}` : ''} and noticed you don't have a dedicated website yet. We build fast ~0.5 MB websites & software at Merqurie (merqurie.com) with 10% launch off (MERQ10) + a free 24h sample homepage preview. Should I prepare one for you?`;
  }
  if (item.website_status === 'BROKEN_SITE' || item.website_status === 'INSECURE_HTTP') {
    return `Hi ${name}! Quick heads-up from Merqurie (merqurie.com) — we checked your listing${item.city ? ` in ${item.city}` : ''} and noticed your current site link looks down or unsecure on mobile. Happy to build a fast 24h replacement sample (10% off MERQ10 this week). Want to see 2 live examples?`;
  }
  return `Hi ${name}! Jagadish here from Merqurie (merqurie.com) following up on your ${scope}. We can build a free 24h sample preview first, plus 10% Launch Offer (MERQ10) this week. Shall I share two live links?`;
}

/**
 * Eye-friendly official WhatsApp Dark theme studio embedded right inside /admin.
 * Combines Cloud CRM Follow-Up Queue + Live local Baileys Bridge (http://localhost:5000).
 */
export default function WhatsAppStudio({
  inquiries = [],
  callSheet = [],
  onUpdateWhatsAppRow,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'queued' | 'sent' | 'hot'
  const [search, setSearch] = useState('');
  const [selectedKey, setSelectedKey] = useState(null);
  const [draftText, setDraftText] = useState('');
  const [baileysState, setBaileysState] = useState({
    reachable: false,
    status: 'offline',
    phone: null,
    qr: null,
    syncText: '',
    aiMode: 'ai',
  });
  const [baileysMessages, setBaileysMessages] = useState([]);
  const [busyAction, setBusyAction] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  // Unified conversation contacts across Inbound Enquiries + Cold Call Sheet
  const contacts = useMemo(() => {
    const items = [];
    inquiries.forEach((r) => {
      items.push({
        _key: `inquiries:${r.id}`,
        _table: 'inquiries',
        id: r.id,
        title: r.business_name,
        phone: r.phone,
        digits: cleanDigits(r.phone),
        city: r.city,
        scope: r.industry,
        stage: r.status,
        mindset: r.mindset,
        remarks: r.remarks || r.notes || '',
        whatsapp_status: r.whatsapp_status || 'none',
        whatsapp_queued_message: r.whatsapp_queued_message || '',
        whatsapp_sent_at: r.whatsapp_sent_at,
        website_status: '',
        website_note: '',
        created_at: r.created_at,
      });
    });
    callSheet.forEach((r) => {
      if (r.qualification === 'unqualified' && r.whatsapp_status === 'none' && r.call_status === 'pending') {
        return; // Keep sidebar focused on active leads / qualified prospects unless queued/contacted
      }
      items.push({
        _key: `call_sheet:${r.id}`,
        _table: 'call_sheet',
        id: r.id,
        title: r.name,
        phone: r.mobile_10d || r.phone,
        digits: cleanDigits(r.mobile_10d || r.phone),
        city: r.city,
        scope: r.niche || r.category,
        stage: r.call_status,
        mindset: r.mindset,
        remarks: r.remarks || r.website_note || '',
        whatsapp_status: r.whatsapp_status || 'none',
        whatsapp_queued_message: r.whatsapp_queued_message || '',
        whatsapp_sent_at: r.whatsapp_sent_at,
        website_status: r.website_status,
        website_note: r.website_note,
        created_at: r.updated_at || r.created_at,
      });
    });
    return items.sort((a, b) => {
      const aQ = a.whatsapp_status === 'queued' ? 2 : a.mindset === 'hot' ? 1 : 0;
      const bQ = b.whatsapp_status === 'queued' ? 2 : b.mindset === 'hot' ? 1 : 0;
      if (aQ !== bQ) return bQ - aQ;
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [inquiries, callSheet]);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (filter === 'queued' && c.whatsapp_status !== 'queued') return false;
      if (filter === 'sent' && c.whatsapp_status !== 'sent') return false;
      if (filter === 'hot' && c.mindset !== 'hot' && c.stage !== 'qualified') return false;
      if (!q) return true;
      return (
        c.title?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.city?.toLowerCase().includes(q)
      );
    });
  }, [contacts, filter, search]);

  const activeContact = useMemo(() => {
    return (
      filteredContacts.find((c) => c._key === selectedKey) ||
      filteredContacts[0] ||
      null
    );
  }, [filteredContacts, selectedKey]);

  useEffect(() => {
    if (activeContact) {
      setDraftText(defaultFollowupCopy(activeContact));
    }
  }, [activeContact?._key]);

  const pollBaileys = useCallback(async () => {
    try {
      const [stRes, msgRes, setRes] = await Promise.all([
        fetch(`${BAILEYS_BASE}/api/status`, { mode: 'cors' }),
        fetch(`${BAILEYS_BASE}/api/messages`, { mode: 'cors' }),
        fetch(`${BAILEYS_BASE}/api/settings`, { mode: 'cors' }),
      ]);
      if (!stRes.ok) throw new Error('offline');
      const st = await stRes.json();
      const msgs = msgRes.ok ? await msgRes.json() : [];
      const settings = setRes.ok ? await setRes.json() : {};
      setBaileysState({
        reachable: true,
        status: st.status || 'disconnected',
        phone: st.phone || null,
        qr: st.qr || null,
        syncText: st.supabaseSync?.statusText || '',
        aiMode: settings.mode || 'ai',
      });
      setBaileysMessages(Array.isArray(msgs) ? msgs : []);
    } catch {
      setBaileysState((prev) => ({ ...prev, reachable: false, status: 'offline' }));
    }
  }, []);

  useEffect(() => {
    pollBaileys();
    const id = setInterval(pollBaileys, 6000);
    return () => clearInterval(id);
  }, [pollBaileys]);

  const threadMessages = useMemo(() => {
    if (!activeContact?.digits) return [];
    return baileysMessages
      .filter((m) => cleanDigits(m.phone) === activeContact.digits)
      .slice(0, 12)
      .reverse();
  }, [baileysMessages, activeContact?.digits]);

  const handleQueueCloudBot = async () => {
    if (!activeContact) return;
    setBusyAction('queue');
    try {
      await onUpdateWhatsAppRow(activeContact._table, activeContact.id, {
        whatsapp_status: 'queued',
        whatsapp_queued_message: draftText.trim(),
      });
      setActionNotice('Queued in Cloud — Baileys bot will auto-send next sync.');
    } finally {
      setBusyAction('');
      setTimeout(() => setActionNotice(''), 3000);
    }
  };

  const handleSendDirectBaileys = async () => {
    if (!activeContact || !draftText.trim() || !baileysState.reachable) return;
    setBusyAction('send');
    try {
      const res = await fetch(`${BAILEYS_BASE}/api/messages/send-direct`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: activeContact.digits, text: draftText.trim() }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Failed to send');

      await onUpdateWhatsAppRow(activeContact._table, activeContact.id, {
        whatsapp_status: 'sent',
        whatsapp_sent_at: new Date().toISOString(),
        whatsapp_queued_message: draftText.trim(),
      });
      setActionNotice('Sent directly via connected WhatsApp Baileys session!');
      pollBaileys();
    } catch (err) {
      setActionNotice(`Baileys send note: ${err.message}`);
    } finally {
      setBusyAction('');
      setTimeout(() => setActionNotice(''), 3500);
    }
  };

  const handleGeminiDraft = async () => {
    if (!activeContact || !baileysState.reachable) return;
    setBusyAction('ai');
    try {
      const res = await fetch(`${BAILEYS_BASE}/api/ai/draft-followup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: activeContact.title,
          industry: activeContact.scope,
          city: activeContact.city,
          mindset: activeContact.mindset,
          remarks: activeContact.remarks,
          website_status: activeContact.website_status,
          website_note: activeContact.website_note,
        }),
      });
      const data = await res.json();
      if (data.draft) setDraftText(data.draft);
    } finally {
      setBusyAction('');
    }
  };

  const handleSyncNow = async () => {
    if (!baileysState.reachable) return;
    setBusyAction('sync');
    try {
      const res = await fetch(`${BAILEYS_BASE}/api/supabase/sync-now`, { method: 'POST' });
      const data = await res.json();
      setActionNotice(data.note || `Synced ${data.synced || 0} message(s)`);
      pollBaileys();
    } finally {
      setBusyAction('');
      setTimeout(() => setActionNotice(''), 3500);
    }
  };

  const waAppUrl = activeContact?.digits
    ? `https://wa.me/${activeContact.digits}?text=${encodeURIComponent(draftText)}`
    : null;

  return (
    <div className="rounded-3xl overflow-hidden border border-[#222E35] bg-[#0B141A] text-[#E9EDEF] shadow-2xl">
      {/* Official WhatsApp Dark Top Bridge Bar */}
      <div className="bg-[#202C33] px-4 py-3 border-b border-[#2A3942] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#00A884]/20 border border-[#00A884]/45 flex items-center justify-center">
            <WhatsAppIcon className="w-5 h-5 fill-[#00A884]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-sm sm:text-base text-[#E9EDEF]">
                WhatsApp Native Studio
              </h2>
              {baileysState.reachable ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#005C4B] text-[#E9EDEF] border border-[#00A884]/50">
                  <Wifi className="w-3 h-3 text-[#25D366]" />
                  <span>
                    {baileysState.status === 'connected'
                      ? `Baileys Live (+${baileysState.phone})`
                      : baileysState.status}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#182229] text-[#8696A0] border border-[#2A3942]">
                  <WifiOff className="w-3 h-3" />
                  <span>Cloud Mode (Baileys PC Offline)</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#8696A0] hidden sm:block">
              Eye-friendly #0B141A workspace · Queue follow-ups from mobile or send straight via Baileys + Gemini AI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {baileysState.reachable && (
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={busyAction === 'sync'}
              className="px-3 py-2 rounded-xl bg-[#00A884] hover:bg-[#06CF9C] text-[#0B141A] font-mono font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'sync' ? 'animate-spin' : ''}`} />
              <span>Sync Queue</span>
            </button>
          )}
          <a
            href={BAILEYS_BASE}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl bg-[#111B21] hover:bg-[#2A3942] border border-[#2A3942] text-[#00A884] text-xs font-mono font-bold inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Open Baileys (Port 5000)</span>
            <span className="sm:hidden">Baileys</span>
          </a>
        </div>
      </div>

      {/* Inline QR Scan Banner when Baileys needs WhatsApp Linked Device scan */}
      {baileysState.reachable && baileysState.status === 'scan_qr' && baileysState.qr && (
        <div className="bg-[#182229] border-b border-[#2A3942] p-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
          <img
            src={baileysState.qr}
            alt="Scan WhatsApp Baileys QR"
            className="w-28 h-28 rounded-xl bg-white p-1.5 shrink-0"
          />
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#00A884] inline-flex items-center gap-1.5">
              <QrCode className="w-4 h-4" />
              <span>Scan to Link Baileys Bot Inside Cockpit</span>
            </p>
            <p className="text-xs text-[#8696A0]">
              WhatsApp on Phone → Linked Devices → Link a Device → Scan this live QR.
            </p>
          </div>
        </div>
      )}

      {/* Split WhatsApp Two-Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px] max-h-[72dvh]">
        {/* LEFT PANE: Conversations & Queued Leads (#111B21) */}
        <div className="lg:col-span-4 bg-[#111B21] border-b lg:border-b-0 lg:border-r border-[#222E35] flex flex-col max-h-[260px] lg:max-h-[72dvh]">
          <div className="p-2.5 space-y-2 border-b border-[#222E35]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8696A0] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chat or phone..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#202C33] text-xs text-[#E9EDEF] placeholder:text-[#8696A0] focus:outline-none focus:ring-1 focus:ring-[#00A884]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'all', label: 'All' },
                { id: 'queued', label: 'Queued' },
                { id: 'sent', label: 'Sent' },
                { id: 'hot', label: 'Hot / Qual' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                    filter === pill.id
                      ? 'bg-[#00A884]/20 text-[#00A884] border border-[#00A884]/40 font-semibold'
                      : 'bg-[#202C33] text-[#8696A0] hover:text-[#E9EDEF]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#222E35]/70">
            {filteredContacts.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#8696A0]">No contacts match this WhatsApp filter.</p>
            ) : (
              filteredContacts.slice(0, 60).map((c) => {
                const selected = activeContact?._key === c._key;
                return (
                  <button
                    key={c._key}
                    type="button"
                    onClick={() => setSelectedKey(c._key)}
                    className={`w-full text-left px-3.5 py-3 flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                      selected ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#005C4B] text-[#E9EDEF] font-bold text-xs flex items-center justify-center shrink-0">
                        {(c.title || 'P').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs sm:text-sm text-[#E9EDEF] truncate">
                          {c.title}
                        </div>
                        <div className="text-[11px] text-[#8696A0] truncate">
                          {c.remarks || c.scope || c.phone}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                          c.whatsapp_status === 'queued'
                            ? 'bg-[#00A884]/20 text-[#25D366]'
                            : c.whatsapp_status === 'sent'
                            ? 'text-[#53BDEB]'
                            : 'text-[#8696A0]'
                        }`}
                      >
                        {c.whatsapp_status === 'queued'
                          ? 'Queued'
                          : c.whatsapp_status === 'sent'
                          ? '✓✓ Sent'
                          : c._table === 'call_sheet'
                          ? 'Call'
                          : 'Lead'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: WhatsApp Conversation & Follow-Up Composer (#0B141A) */}
        <div
          className="lg:col-span-8 flex flex-col justify-between relative"
          style={{
            backgroundColor: '#0B141A',
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {!activeContact ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8696A0] space-y-2">
              <MessageCircle className="w-10 h-10 text-[#00A884]/50" />
              <p className="text-sm font-medium text-[#E9EDEF]">Select a prospect to draft or send follow-up</p>
            </div>
          ) : (
            <>
              {/* Active Chat Header */}
              <div className="bg-[#202C33] px-4 py-3 border-b border-[#222E35] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#00A884] text-[#0B141A] font-black text-xs flex items-center justify-center shrink-0">
                    {(activeContact.title || 'P').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#E9EDEF] truncate">{activeContact.title}</div>
                    <div className="text-[11px] font-mono text-[#8696A0] truncate">
                      +{activeContact.digits || activeContact.phone}
                      {activeContact.city ? ` · ${activeContact.city}` : ''}
                      {activeContact.website_status ? ` · ${activeContact.website_status}` : ''}
                    </div>
                  </div>
                </div>

                {baileysState.reachable && (
                  <button
                    type="button"
                    onClick={handleGeminiDraft}
                    disabled={busyAction === 'ai'}
                    className="px-3 py-1.5 rounded-xl bg-[#005C4B] hover:bg-[#017561] text-[#E9EDEF] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>{busyAction === 'ai' ? 'Drafting...' : 'Gemini AI Draft'}</span>
                  </button>
                )}
              </div>

              {/* Chat Canvas Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[220px]">
                {/* System Context Pill */}
                <div className="mx-auto max-w-md rounded-xl bg-[#182229] border border-[#2A3942] px-3.5 py-2 text-center text-[11px] text-[#8696A0]">
                  Stage: <strong className="text-[#E9EDEF]">{activeContact.stage}</strong> · Mindset:{' '}
                  <strong className="text-[#00A884]">{activeContact.mindset || 'neutral'}</strong>
                  {activeContact.remarks ? ` — "${activeContact.remarks}"` : ''}
                </div>

                {/* Live Baileys Message History for this phone */}
                {threadMessages.map((msg) => {
                  const inbound = msg.direction === 'inbound';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${inbound ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow ${
                          inbound
                            ? 'bg-[#202C33] text-[#E9EDEF] rounded-tl-sm'
                            : 'bg-[#005C4B] text-[#E9EDEF] rounded-tr-sm'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.text}</p>
                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#8696A0]">
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {!inbound && <CheckCheck className="w-3 h-3 text-[#53BDEB]" />}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Queued / Draft Preview Bubble */}
                <div className="flex justify-end">
                  <div className="max-w-[90%] sm:max-w-[80%] rounded-2xl rounded-tr-sm bg-[#005C4B]/90 border border-[#00A884]/35 px-4 py-3 text-xs sm:text-sm text-[#E9EDEF] shadow-lg">
                    <div className="text-[10px] font-mono text-[#A7F3D0] mb-1 flex items-center justify-between gap-2">
                      <span>NEXT FOLLOW-UP DRAFT</span>
                      <span>
                        {activeContact.whatsapp_status === 'queued'
                          ? 'Queued for Bot'
                          : activeContact.whatsapp_status === 'sent'
                          ? 'Delivered'
                          : 'Ready'}
                      </span>
                    </div>
                    <p className="whitespace-pre-line leading-relaxed">{draftText}</p>
                  </div>
                </div>
              </div>

              {/* Bottom Composer Dock (#202C33) */}
              <div className="bg-[#202C33] p-3 border-t border-[#222E35] space-y-2.5">
                {actionNotice && (
                  <div className="text-[11px] font-mono text-[#25D366] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>{actionNotice}</span>
                  </div>
                )}

                <textarea
                  rows={2}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Edit personalized follow-up message..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#2A3942] text-xs sm:text-sm text-[#E9EDEF] placeholder:text-[#8696A0] focus:outline-none focus:ring-1 focus:ring-[#00A884]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-[#8696A0]">
                    {baileysState.reachable
                      ? baileysState.syncText || 'Local Baileys linked'
                      : 'Start node index.js on PC for auto-send, or tap Open WhatsApp'}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleQueueCloudBot}
                      disabled={busyAction === 'queue'}
                      className="px-3.5 py-2 rounded-xl bg-[#111B21] hover:bg-[#182229] border border-[#00A884]/45 text-[#25D366] text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Queue Bot</span>
                    </button>

                    {baileysState.reachable && baileysState.status === 'connected' && (
                      <button
                        type="button"
                        onClick={handleSendDirectBaileys}
                        disabled={busyAction === 'send'}
                        className="px-4 py-2 rounded-xl bg-[#00A884] hover:bg-[#06CF9C] text-[#0B141A] text-xs font-mono font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{busyAction === 'send' ? 'Sending...' : 'Send via Baileys'}</span>
                      </button>
                    )}

                    {waAppUrl && (
                      <a
                        href={waAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-[#0B141A] text-xs font-mono font-black inline-flex items-center gap-1.5"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 fill-[#0B141A]" />
                        <span>Open WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
