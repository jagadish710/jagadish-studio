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
  Settings2,
  Sparkles,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import WhatsAppIcon from '../WhatsAppIcon';

const WEBSITE_NICE = {
  NO_WEBSITE: 'No Website',
  SOCIAL_OR_DIRECTORY: 'Social Page Only',
  DIY_WEBSITE: 'DIY Website',
  BROKEN_SITE: 'Site Down',
  INSECURE_HTTP: 'No SSL (HTTP)',
  ACTIVE_WEBSITE: 'Has Website',
  OTHER: 'Prospect',
};

function cleanDigits(phone) {
  let d = String(phone || '').replace(/[^\d]/g, '');
  if (d.startsWith('0') && d.length >= 11) d = d.slice(1);
  if (d.length === 10 && /^[6-9]/.test(d)) d = '91' + d;
  return d;
}

function buildPresetCopy(preset, item) {
  if (!item) return '';
  const name = item.title || item.business_name || item.name || 'Sir / Madam';
  const scope = item.scope || item.industry || item.niche || 'business website';
  const cityBit = item.city ? ` in ${item.city}` : '';

  if (preset === 'sample') {
    return `Hi ${name}! Jagadish from Merqurie (merqurie.com). I can design a free 24-hour homepage preview for your ${scope}${cityBit} first — zero upfront commitment. Want me to send the link here?`;
  }
  if (preset === 'site_fix') {
    if (item.website_status === 'NO_WEBSITE') {
      return `Hi ${name}! I saw your Google Maps listing${cityBit} and noticed you don't have a dedicated website yet. We build fast ~0.5 MB sites at Merqurie (merqurie.com) with 1-tap WhatsApp leads. Should I mock up a free preview?`;
    }
    return `Hi ${name}! Quick heads-up from Merqurie (merqurie.com) — your site link${cityBit} looks broken or unsecure on mobile right now. Happy to share a fast 24h replacement sample (10% off code: MERQ10). Want to see 2 live builds?`;
  }
  if (preset === 'offer') {
    return `Hi ${name}! Quick follow-up from Merqurie (merqurie.com) — we're offering 10% off (code: MERQ10) this week on custom websites & software with zero monthly retainer. Shall I send a quick quote?`;
  }
  // default / initial
  if (item.whatsapp_queued_message?.trim() && preset === 'saved') {
    return item.whatsapp_queued_message;
  }
  if (item.website_status === 'NO_WEBSITE') {
    return `Hi ${name}! Saw your listing${cityBit} on Google Maps. We build fast websites with 1-tap WhatsApp enquiries at Merqurie (merqurie.com) — 10% off this week (MERQ10) + free 24h sample first. Want to see one?`;
  }
  if (item.website_status === 'BROKEN_SITE' || item.website_status === 'INSECURE_HTTP') {
    return `Hi ${name}! Checked your site link${cityBit} — it looks down or not opening cleanly on mobile. I run Merqurie (merqurie.com) and can send a fast 24h sample replacement (10% off MERQ10). Want to look at 2 live examples?`;
  }
  return `Hi ${name}! Jagadish here from Merqurie (merqurie.com) following up on your ${scope}. Happy to prepare a free 24h sample preview first + 10% Launch Offer (MERQ10). Shall I share two live links?`;
}

export default function WhatsAppStudio({
  inquiries = [],
  callSheet = [],
  waBotUrl = 'http://localhost:5000',
  onSaveWaBotUrl,
  onUpdateWhatsAppRow,
  onClearAllQueued,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'queued' | 'sent' | 'hot'
  const [search, setSearch] = useState('');
  const [selectedKey, setSelectedKey] = useState(null);
  const [draftText, setDraftText] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [botUrlInput, setBotUrlInput] = useState(waBotUrl);
  const [botState, setBotState] = useState({
    reachable: false,
    status: 'offline',
    phone: null,
    qr: null,
    syncText: '',
  });
  const [baileysMessages, setBaileysMessages] = useState([]);
  const [busyAction, setBusyAction] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  useEffect(() => {
    setBotUrlInput(waBotUrl);
  }, [waBotUrl]);

  const botBase = useMemo(
    () => (waBotUrl || 'http://localhost:5000').trim().replace(/\/+$/, ''),
    [waBotUrl],
  );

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
        return;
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

  const tabCounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let all = 0;
    let queued = 0;
    let sent = 0;
    let hot = 0;
    contacts.forEach((c) => {
      const ok =
        !q ||
        c.title?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.city?.toLowerCase().includes(q);
      if (!ok) return;
      all += 1;
      if (c.whatsapp_status === 'queued') queued += 1;
      if (c.whatsapp_status === 'sent') sent += 1;
      if (c.mindset === 'hot' || c.stage === 'qualified') hot += 1;
    });
    return { all, queued, sent, hot };
  }, [contacts, search]);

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
      setDraftText(buildPresetCopy('saved', activeContact));
    }
  }, [activeContact?._key]);

  const pollBot = useCallback(async () => {
    try {
      const [stRes, msgRes] = await Promise.all([
        fetch(`${botBase}/api/status`, { mode: 'cors' }),
        fetch(`${botBase}/api/messages`, { mode: 'cors' }),
      ]);
      if (!stRes.ok) throw new Error('offline');
      const st = await stRes.json();
      const msgs = msgRes.ok ? await msgRes.json() : [];
      setBotState({
        reachable: true,
        status: st.status || 'disconnected',
        phone: st.phone || null,
        qr: st.qr || null,
        syncText: st.supabaseSync?.statusText || '',
      });
      setBaileysMessages(Array.isArray(msgs) ? msgs : []);
    } catch {
      setBotState((prev) => ({ ...prev, reachable: false, status: 'offline' }));
    }
  }, [botBase]);

  useEffect(() => {
    pollBot();
    const id = setInterval(pollBot, 6000);
    return () => clearInterval(id);
  }, [pollBot]);

  const threadMessages = useMemo(() => {
    if (!activeContact?.digits) return [];
    return baileysMessages
      .filter((m) => cleanDigits(m.phone) === activeContact.digits)
      .slice(0, 12)
      .reverse();
  }, [baileysMessages, activeContact?.digits]);

  const flashNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 3200);
  };

  const handleQueueCloudBot = async () => {
    if (!activeContact) return;
    setBusyAction('queue');
    try {
      await onUpdateWhatsAppRow(activeContact._table, activeContact.id, {
        whatsapp_status: 'queued',
        whatsapp_queued_message: draftText.trim(),
      });
      flashNotice(
        activeContact.whatsapp_status === 'queued'
          ? 'Updated queued message.'
          : 'Added to bot follow-up queue.',
      );
    } finally {
      setBusyAction('');
    }
  };

  const handleCancelQueue = async (contact = activeContact) => {
    if (!contact) return;
    setBusyAction('cancel');
    try {
      await onUpdateWhatsAppRow(contact._table, contact.id, {
        whatsapp_status: 'none',
      });
      flashNotice(`Removed ${contact.title} from queue.`);
    } finally {
      setBusyAction('');
    }
  };

  const handleClearQueueAll = async () => {
    if (!onClearAllQueued || tabCounts.queued === 0) return;
    setBusyAction('clear_all');
    try {
      await onClearAllQueued();
      flashNotice('Cleared all queued follow-ups.');
    } finally {
      setBusyAction('');
    }
  };

  const handleMarkSent = async () => {
    if (!activeContact) return;
    setBusyAction('mark_sent');
    try {
      const stagePatch = ['new', 'pending'].includes(activeContact.stage)
        ? { [activeContact._table === 'call_sheet' ? 'call_status' : 'status']: 'contacted' }
        : {};
      await onUpdateWhatsAppRow(activeContact._table, activeContact.id, {
        whatsapp_status: 'sent',
        whatsapp_sent_at: new Date().toISOString(),
        whatsapp_queued_message: draftText.trim(),
        ...stagePatch,
      });
      flashNotice('Marked as Sent.');
    } finally {
      setBusyAction('');
    }
  };

  const handleSendDirectBaileys = async () => {
    if (!activeContact || !draftText.trim() || !botState.reachable) return;
    setBusyAction('send');
    try {
      const res = await fetch(`${botBase}/api/messages/send-direct`, {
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
      flashNotice('Sent directly via WhatsApp Bot.');
      pollBot();
    } catch (err) {
      flashNotice(`Send error: ${err.message}`);
    } finally {
      setBusyAction('');
    }
  };

  const handleGeminiDraft = async () => {
    if (!activeContact || !botState.reachable) return;
    setBusyAction('ai');
    try {
      const res = await fetch(`${botBase}/api/ai/draft-followup`, {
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
    if (!botState.reachable) return;
    setBusyAction('sync');
    try {
      const res = await fetch(`${botBase}/api/supabase/sync-now`, { method: 'POST' });
      const data = await res.json();
      flashNotice(data.note || `Synced ${data.synced || 0} message(s)`);
      pollBot();
    } finally {
      setBusyAction('');
    }
  };

  const saveBotEndpoint = async (e) => {
    e.preventDefault();
    if (onSaveWaBotUrl) {
      await onSaveWaBotUrl(botUrlInput);
      flashNotice('Saved bot URL.');
      setSettingsOpen(false);
    }
  };

  const waAppUrl = activeContact?.digits
    ? `https://wa.me/${activeContact.digits}?text=${encodeURIComponent(draftText)}`
    : null;

  return (
    <div className="rounded-3xl overflow-hidden border border-[#222E35] bg-[#0B141A] text-[#E9EDEF] shadow-2xl">
      {/* Top Bar */}
      <div className="bg-[#202C33] px-4 py-3 border-b border-[#2A3942] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#00A884]/20 border border-[#00A884]/45 flex items-center justify-center shrink-0">
            <WhatsAppIcon className="w-4 h-4 fill-[#00A884]" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display font-bold text-sm sm:text-base text-[#E9EDEF]">
              WhatsApp Native Studio
            </h2>
            {botState.reachable ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#005C4B] text-[#E9EDEF] border border-[#00A884]/50">
                <Wifi className="w-3 h-3 text-[#25D366]" />
                <span>{botState.status === 'connected' ? `Bot Live (+${botState.phone})` : botState.status}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#182229] text-[#8696A0] border border-[#2A3942]">
                <WifiOff className="w-3 h-3" />
                <span>Bot Offline</span>
              </span>
            )}
          </div>
        </div>

        <div role="toolbar" aria-label="WhatsApp actions" className="flex flex-wrap items-center gap-2">
          {tabCounts.queued > 0 && (
            <button
              type="button"
              onClick={handleClearQueueAll}
              disabled={busyAction === 'clear_all'}
              className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 font-mono font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Queue ({tabCounts.queued})</span>
            </button>
          )}
          {botState.reachable && (
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={busyAction === 'sync'}
              className="px-3 py-2 rounded-xl bg-[#00A884] hover:bg-[#06CF9C] text-[#0B141A] font-mono font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'sync' ? 'animate-spin' : ''}`} />
              <span>Sync Now</span>
            </button>
          )}
          <button
            type="button"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((prev) => !prev)}
            title="Bot connection settings"
            aria-label="Bot connection settings"
            className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              settingsOpen
                ? 'bg-[#00A884]/20 border-[#00A884] text-[#00A884]'
                : 'bg-[#111B21] hover:bg-[#2A3942] border-[#2A3942] text-[#E9EDEF]'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bot URL</span>
          </button>
          <a
            href={botBase}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl bg-[#111B21] hover:bg-[#2A3942] border border-[#2A3942] text-[#00A884] text-xs font-mono font-bold inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Open Bot</span>
          </a>
        </div>
      </div>

      {/* Collapsible Bot Connection URL Config */}
      {settingsOpen && (
        <form
          onSubmit={saveBotEndpoint}
          className="bg-[#182229] border-b border-[#2A3942] px-4 py-3 flex flex-wrap items-center gap-2.5"
        >
          <label htmlFor="wa-bot-url" className="text-[11px] font-mono text-[#8696A0]">
            Bot Endpoint:
          </label>
          <input
            id="wa-bot-url"
            type="url"
            value={botUrlInput}
            onChange={(e) => setBotUrlInput(e.target.value)}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="http://localhost:5000 or https://your-bot.up.railway.app"
            className="flex-1 min-w-[220px] px-3 py-1.5 rounded-xl bg-[#0B141A] border border-[#2A3942] text-xs font-mono text-[#E9EDEF]"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-xl bg-[#00A884] text-[#0B141A] font-mono font-black text-xs cursor-pointer"
          >
            Save URL
          </button>
        </form>
      )}

      {/* Inline QR Scan Banner when Bot needs WhatsApp Linked Device scan */}
      {botState.reachable && botState.status === 'scan_qr' && botState.qr && (
        <div className="bg-[#182229] border-b border-[#2A3942] p-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
          <img
            src={botState.qr}
            alt="Scan WhatsApp Bot QR"
            className="w-28 h-28 rounded-xl bg-white p-1.5 shrink-0"
          />
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#00A884] inline-flex items-center gap-1.5">
              <QrCode className="w-4 h-4" />
              <span>Scan to Link WhatsApp Bot</span>
            </p>
            <p className="text-xs text-[#8696A0]">
              WhatsApp on Phone → Linked Devices → Link a Device
            </p>
          </div>
        </div>
      )}

      {/* Split WhatsApp Two-Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[560px] max-h-[76dvh]">
        {/* LEFT PANE: Contacts */}
        <div className="lg:col-span-4 bg-[#111B21] border-b lg:border-b-0 lg:border-r border-[#222E35] flex flex-col max-h-[260px] lg:max-h-[76dvh]">
          <div className="p-2.5 space-y-2 border-b border-[#222E35]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8696A0] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Search chat or phone..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#202C33] text-xs text-[#E9EDEF] placeholder:text-[#8696A0] focus:outline-none focus:ring-1 focus:ring-[#00A884]"
              />
            </div>

            <div role="group" aria-label="Filter contacts" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'all', label: `All (${tabCounts.all})` },
                { id: 'queued', label: `Queued (${tabCounts.queued})` },
                { id: 'sent', label: `Sent (${tabCounts.sent})` },
                { id: 'hot', label: `Hot (${tabCounts.hot})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={filter === pill.id}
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
              <p className="p-6 text-center text-xs text-[#8696A0]">No contacts match this filter.</p>
            ) : (
              filteredContacts.slice(0, 60).map((c) => {
                const selected = activeContact?._key === c._key;
                return (
                  <div
                    key={c._key}
                    className={`flex items-center justify-between gap-1 px-3 py-2.5 transition-colors ${
                      selected ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]/70'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedKey(c._key)}
                      className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-full bg-[#005C4B] text-[#E9EDEF] font-bold text-xs flex items-center justify-center shrink-0">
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
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {c.whatsapp_status === 'queued' ? (
                        <button
                          type="button"
                          onClick={() => handleCancelQueue(c)}
                          title={`Cancel queue for ${c.title}`}
                          aria-label={`Cancel queue for ${c.title}`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-mono font-semibold bg-[#00A884]/20 hover:bg-rose-500/25 text-[#25D366] hover:text-rose-200 cursor-pointer"
                        >
                          <span>Queued</span>
                          <X className="w-3 h-3" />
                        </button>
                      ) : (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                            c.whatsapp_status === 'sent' ? 'text-[#53BDEB]' : 'text-[#8696A0]'
                          }`}
                        >
                          {c.whatsapp_status === 'sent'
                            ? '✓✓ Sent'
                            : c._table === 'call_sheet'
                            ? 'Call'
                            : 'Lead'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: Conversation & Follow-Up Composer */}
        <div
          className="lg:col-span-8 flex flex-col justify-between relative"
          style={{
            backgroundColor: '#0B141A',
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {!activeContact ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8696A0] space-y-2">
              <MessageCircle className="w-10 h-10 text-[#00A884]/50" />
              <p className="text-sm font-medium text-[#E9EDEF]">Select a contact to write or send a follow-up</p>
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
                      {activeContact.website_status
                        ? ` · ${WEBSITE_NICE[activeContact.website_status] || activeContact.website_status}`
                        : ''}
                    </div>
                  </div>
                </div>

                {botState.reachable && (
                  <button
                    type="button"
                    onClick={handleGeminiDraft}
                    disabled={busyAction === 'ai'}
                    className="px-3 py-1.5 rounded-xl bg-[#005C4B] hover:bg-[#017561] text-[#E9EDEF] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>{busyAction === 'ai' ? 'Drafting...' : 'AI Rewrite'}</span>
                  </button>
                )}
              </div>

              {/* Chat Canvas Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px]">
                {activeContact.remarks && (
                  <div className="mx-auto max-w-md rounded-xl bg-[#182229] border border-[#2A3942] px-3.5 py-2 text-center text-[11px] text-[#8696A0]">
                    {activeContact.remarks}
                  </div>
                )}

                {threadMessages.map((msg) => {
                  const inbound = msg.direction === 'inbound';
                  return (
                    <div key={msg.id} className={`flex ${inbound ? 'justify-start' : 'justify-end'}`}>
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

                <div className="flex justify-end">
                  <div className="max-w-[90%] sm:max-w-[80%] rounded-2xl rounded-tr-sm bg-[#005C4B]/90 border border-[#00A884]/35 px-4 py-3 text-xs sm:text-sm text-[#E9EDEF] shadow-lg">
                    <div className="text-[10px] font-mono text-[#A7F3D0] mb-1 flex items-center justify-between gap-3">
                      <span>MESSAGE PREVIEW</span>
                      <span>
                        {activeContact.whatsapp_status === 'queued'
                          ? 'Queued'
                          : activeContact.whatsapp_status === 'sent'
                          ? 'Sent'
                          : 'Draft'}
                      </span>
                    </div>
                    <p className="whitespace-pre-line leading-relaxed">{draftText}</p>
                  </div>
                </div>
              </div>

              {/* Bottom Composer Dock */}
              <div className="bg-[#202C33] p-3 border-t border-[#222E35] space-y-2.5">
                <p role="status" className="min-h-[16px] text-[11px] font-mono text-[#25D366]">
                  {actionNotice}
                </p>

                {/* Quick Pitch Presets */}
                <div role="group" aria-label="Message templates" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'initial', label: 'Standard Pitch' },
                    { id: 'site_fix', label: 'Website Fix' },
                    { id: 'sample', label: 'Free 24h Sample' },
                    { id: 'offer', label: '10% Off (MERQ10)' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setDraftText(buildPresetCopy(p.id, activeContact))}
                      className="px-2.5 py-1 rounded-lg bg-[#111B21] hover:bg-[#2A3942] border border-[#2A3942] text-[11px] font-mono text-[#8696A0] hover:text-[#E9EDEF] whitespace-nowrap cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Write follow-up message..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#2A3942] text-xs sm:text-sm text-[#E9EDEF] placeholder:text-[#8696A0] focus:outline-none focus:ring-1 focus:ring-[#00A884]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {activeContact.whatsapp_status === 'queued' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCancelQueue(activeContact)}
                          disabled={busyAction === 'cancel'}
                          className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/45 text-rose-200 text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel Queue</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleQueueCloudBot}
                          disabled={busyAction === 'queue'}
                          className="px-3 py-2 rounded-xl bg-[#111B21] hover:bg-[#182229] border border-[#2A3942] text-[#E9EDEF] text-xs font-mono font-semibold cursor-pointer"
                        >
                          Update Draft
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleQueueCloudBot}
                        disabled={busyAction === 'queue'}
                        className="px-3.5 py-2 rounded-xl bg-[#111B21] hover:bg-[#182229] border border-[#00A884]/45 text-[#25D366] text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        <span>Queue Bot</span>
                      </button>
                    )}

                    {activeContact.whatsapp_status !== 'sent' && (
                      <button
                        type="button"
                        onClick={handleMarkSent}
                        disabled={busyAction === 'mark_sent'}
                        className="px-3 py-2 rounded-xl bg-[#111B21] hover:bg-[#182229] border border-[#2A3942] text-[#53BDEB] text-xs font-mono font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Sent</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {botState.reachable && botState.status === 'connected' && (
                      <button
                        type="button"
                        onClick={handleSendDirectBaileys}
                        disabled={busyAction === 'send'}
                        className="px-4 py-2 rounded-xl bg-[#00A884] hover:bg-[#06CF9C] text-[#0B141A] text-xs font-mono font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{busyAction === 'send' ? 'Sending...' : 'Send via Bot'}</span>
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
