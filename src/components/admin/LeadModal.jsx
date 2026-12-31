import React, { useEffect, useRef, useState } from 'react';
import { Bell, Bot, CalendarClock, FileSpreadsheet, Upload, X } from 'lucide-react';

export const PIPELINE_STATUSES = [
  { id: 'new', label: 'New', tone: 'bg-amber-400/20 text-amber-200 border-amber-300/40' },
  { id: 'contacted', label: 'Contacted', tone: 'bg-sky-400/20 text-sky-200 border-sky-300/40' },
  { id: 'qualified', label: 'Qualified', tone: 'bg-indigo-400/20 text-indigo-200 border-indigo-300/40' },
  { id: 'idle', label: 'Idle / Later', tone: 'bg-purple-400/20 text-purple-200 border-purple-300/40' },
  { id: 'won', label: 'Converted', tone: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/40' },
  { id: 'dropped', label: 'Dropped', tone: 'bg-rose-400/20 text-rose-200 border-rose-300/40' },
  { id: 'archived', label: 'Archived', tone: 'bg-white/10 text-slate-300 border-white/20' },
];

export const MINDSET_OPTIONS = [
  { id: 'hot', emoji: '🔥', label: 'Hot' },
  { id: 'price_sensitive', emoji: '💰', label: 'Price' },
  { id: 'comparing', emoji: '🤔', label: 'Comparing' },
  { id: 'busy_later', emoji: '⏳', label: 'Busy' },
  { id: 'skeptical', emoji: '🛡️', label: 'Skeptical' },
  { id: 'cold', emoji: '❄️', label: 'Cold' },
  { id: 'neutral', emoji: '➖', label: 'Neutral' },
];

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

function quickScheduleIso(hoursOffset, fixedHour = null) {
  const dt = new Date(Date.now() + hoursOffset * 3600 * 1000);
  if (fixedHour !== null) {
    dt.setHours(fixedHour, 0, 0, 0);
  }
  return toLocalDateTimeInput(dt.toISOString());
}

/**
 * Native <dialog> modal following Modern Web Guidance:
 * - Opens via showModal() for built-in Esc, back gesture, top-layer, and focus return
 * - Uses pointerdown+pointerup bounds test for safe click-outside dismiss fallback
 */
function useNativeModal(open, onClose) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    let pressedOutside = false;

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && isOutside(e)) onClose();
    };
    const onCancel = (e) => {
      e.preventDefault();
      onClose();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    dialog.addEventListener('cancel', onCancel);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
      dialog.removeEventListener('cancel', onCancel);
    };
  }, [onClose]);

  return ref;
}

export function LeadEditorModal({ open, initialLead, onClose, onSave }) {
  const dialogRef = useNativeModal(open, onClose);
  const isNew = !initialLead?.id;

  const [form, setForm] = useState({
    business_name: '',
    phone: '',
    city: '',
    industry: 'Business Website',
    status: 'contacted',
    mindset: 'neutral',
    remarks: '',
    follow_up_local: '',
    queueWhatsApp: false,
    whatsapp_queued_message: '',
    deal_value_inr: '',
    logCallNow: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      business_name: initialLead?.business_name || '',
      phone: initialLead?.phone || '',
      city: initialLead?.city || '',
      industry: initialLead?.industry || 'Business Website',
      status: initialLead?.status || 'contacted',
      mindset: initialLead?.mindset || 'neutral',
      remarks: initialLead?.remarks || initialLead?.notes || '',
      follow_up_local: toLocalDateTimeInput(initialLead?.follow_up_at),
      queueWhatsApp: initialLead?.whatsapp_status === 'queued',
      whatsapp_queued_message: initialLead?.whatsapp_queued_message || '',
      deal_value_inr: initialLead?.deal_value_inr ? String(initialLead.deal_value_inr) : '',
      logCallNow: isNew,
    });
  }, [open, initialLead, isNew]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.business_name.trim() || !form.phone.trim()) return;
    setSaving(true);
    try {
      const followUpIso = form.follow_up_local
        ? new Date(form.follow_up_local).toISOString()
        : null;
      await onSave({
        id: initialLead?.id || null,
        business_name: form.business_name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        industry: form.industry.trim() || 'Business Website',
        status: form.status,
        mindset: form.mindset,
        remarks: form.remarks.trim(),
        follow_up_at: followUpIso,
        whatsapp_status: form.queueWhatsApp
          ? 'queued'
          : initialLead?.whatsapp_status === 'queued'
          ? 'none'
          : initialLead?.whatsapp_status || 'none',
        whatsapp_queued_message: form.whatsapp_queued_message.trim(),
        deal_value_inr: form.deal_value_inr ? Number(form.deal_value_inr) : null,
        logCallNow: form.logCallNow,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="lead-modal-title"
      className="w-[calc(100%-1.5rem)] max-w-lg m-auto rounded-3xl bg-[#0B1120] text-white border border-white/20 p-0 shadow-2xl overflow-y-auto max-h-[90dvh]"
    >
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h1 id="lead-modal-title" className="text-lg font-black font-display">
            {isNew ? 'Log Cold Call / Lead' : 'Update Outcome & Reminder'}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="lead-biz" className="block text-[11px] font-mono text-slate-300 mb-1">
              Business / Contact
            </label>
            <input
              id="lead-biz"
              required
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              placeholder="e.g. Sri Clinic / Arjun"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/[0.08] border border-white/15 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="lead-phone" className="block text-[11px] font-mono text-slate-300 mb-1">
              Phone / WhatsApp
            </label>
            <input
              id="lead-phone"
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98..."
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/[0.08] border border-white/15 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="lead-scope" className="block text-[11px] font-mono text-slate-300 mb-1">
              Category / Scope
            </label>
            <input
              id="lead-scope"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              placeholder="Website / App / Software"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/[0.08] border border-white/15 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="lead-city" className="block text-[11px] font-mono text-slate-300 mb-1">
              City
            </label>
            <input
              id="lead-city"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Chennai / Coimbatore"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/[0.08] border border-white/15 text-sm text-white"
            />
          </div>
        </div>

        {/* 1-Tap Outcome Stage Chips */}
        <div>
          <span className="block text-[11px] font-mono text-slate-300 mb-1.5">Pipeline Status</span>
          <div className="flex flex-wrap gap-1.5">
            {PIPELINE_STATUSES.map((st) => (
              <button
                key={st.id}
                type="button"
                aria-pressed={form.status === st.id}
                onClick={() => setForm({ ...form, status: st.id })}
                className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border cursor-pointer transition ${
                  form.status === st.id
                    ? 'bg-white text-slate-950 border-white shadow-sm'
                    : 'bg-white/[0.06] text-slate-300 border-white/15 hover:bg-white/15'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* 1-Tap Client Mindset Chips */}
        <div>
          <span className="block text-[11px] font-mono text-slate-300 mb-1.5">Client Mindset</span>
          <div className="flex flex-wrap gap-1.5">
            {MINDSET_OPTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={form.mindset === m.id}
                onClick={() => setForm({ ...form, mindset: m.id })}
                className={`px-2.5 py-1.5 rounded-full text-xs font-mono font-semibold border cursor-pointer inline-flex items-center gap-1 ${
                  form.mindset === m.id
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                    : 'bg-white/[0.06] text-slate-300 border-white/15 hover:bg-white/15'
                }`}
              >
                <span>{m.emoji}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Call Remarks */}
        <div>
          <label htmlFor="lead-remarks" className="block text-[11px] font-mono text-slate-300 mb-1">
            Call Remarks &amp; Objections
          </label>
          <textarea
            id="lead-remarks"
            rows={2}
            value={form.remarks}
            onChange={(e) => setForm({ ...form, remarks: e.target.value })}
            placeholder="What did they say? Needs WhatsApp demo, call after 6pm, etc."
            className="w-full px-3.5 py-2 rounded-xl bg-white/[0.08] border border-white/15 text-sm text-white"
          />
        </div>

        {/* Telegram Reminder Scheduler */}
        <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-amber-300 inline-flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" />
              <span>Telegram Follow-Up Reminder</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {[
                { label: '+2h', val: () => quickScheduleIso(2) },
                { label: 'Tmrw 10am', val: () => quickScheduleIso(24, 10) },
                { label: '+3d', val: () => quickScheduleIso(72, 11) },
                { label: 'Clear', val: () => '' },
              ].map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => setForm({ ...form, follow_up_local: q.val() })}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono font-bold cursor-pointer"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="datetime-local"
              aria-label="Follow-up date and time"
              value={form.follow_up_local}
              onChange={(e) => setForm({ ...form, follow_up_local: e.target.value })}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-mono text-white"
            />
          </div>
        </div>

        {/* Gemini WhatsApp Auto-Follow-Up Toggle & Deal Value */}
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 space-y-2.5">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-xs font-semibold text-emerald-200 inline-flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Queue Gemini WhatsApp Follow-Up Bot</span>
            </span>
            <input
              type="checkbox"
              checked={form.queueWhatsApp}
              onChange={(e) => setForm({ ...form, queueWhatsApp: e.target.checked })}
              className="w-5 h-5 accent-emerald-400 cursor-pointer"
            />
          </label>
          {form.queueWhatsApp && (
            <input
              type="text"
              value={form.whatsapp_queued_message}
              onChange={(e) => setForm({ ...form, whatsapp_queued_message: e.target.value })}
              placeholder="Optional custom text (leave blank to let Gemini AI write it)"
              className="w-full px-3 py-2 rounded-xl bg-black/30 border border-emerald-400/30 text-xs text-white"
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 items-center">
          {(form.status === 'won' || form.status === 'qualified') ? (
            <div>
              <label htmlFor="lead-deal" className="block text-[10px] font-mono text-slate-300 mb-1">
                Deal Value (INR)
              </label>
              <input
                id="lead-deal"
                type="number"
                min="0"
                value={form.deal_value_inr}
                onChange={(e) => setForm({ ...form, deal_value_inr: e.target.value })}
                placeholder="e.g. 15000"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/15 text-xs font-mono text-white"
              />
            </div>
          ) : (
            <label className="flex items-center gap-2 text-xs font-mono text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.logCallNow}
                onChange={(e) => setForm({ ...form, logCallNow: e.target.checked })}
                className="w-4 h-4 accent-amber-400 cursor-pointer"
              />
              <span>+1 Today&apos;s Call</span>
            </label>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 px-4 min-h-[46px] rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-mono font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Lead'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/**
 * Bulk CSV / Google Sheets / tn-lead-gen CSV Importer for loading up to 40+ cold calls in 1 tap.
 */
export function BulkImportModal({ open, onClose, onImport }) {
  const dialogRef = useNativeModal(open, onClose);
  const [raw, setRaw] = useState('');
  const [importing, setImporting] = useState(false);

  const parseCsv = (text) => {
    if (!text.trim()) return [];
    const lines = text.trim().split(/\r?\n/);
    const rows = [];
    let colIdx = { name: 0, phone: 1, city: -1, category: -1 };

    lines.forEach((line, idx) => {
      const clean = line.trim();
      if (!clean) return;
      const sep = clean.includes('\t') ? '\t' : clean.includes(';') ? ';' : ',';
      const parts = clean.split(sep).map((p) => p.trim().replace(/^["']|["']$/g, ''));

      if (idx === 0 && parts.some((p) => /^(name|business|phone|mobile|city)/i.test(p))) {
        parts.forEach((h, i) => {
          const low = h.toLowerCase();
          if (low.includes('name') || low.includes('business')) colIdx.name = i;
          if (low.includes('phone') || low.includes('mobile') || low.includes('whatsapp')) colIdx.phone = i;
          if (low.includes('city') || low.includes('location')) colIdx.city = i;
          if (low.includes('category') || low.includes('niche') || low.includes('industry')) colIdx.category = i;
        });
        return;
      }

      let name = '';
      let phone = '';
      let city = '';
      let industry = 'Cold Outreach';

      if (parts.length === 1) {
        phone = parts[0];
        name = `Prospect ${rows.length + 1}`;
      } else {
        name = parts[colIdx.name] || parts[0] || `Prospect ${rows.length + 1}`;
        phone = parts[colIdx.phone] || parts[1] || '';
        if (colIdx.city >= 0) city = parts[colIdx.city] || '';
        if (colIdx.category >= 0) industry = parts[colIdx.category] || 'Cold Outreach';
      }

      const digits = phone.replace(/[^\d+]/g, '');
      if (digits.replace(/[^\d]/g, '').length >= 7) {
        rows.push({
          business_name: name.slice(0, 120),
          phone: digits.slice(0, 35),
          city: city.slice(0, 100),
          industry: industry.slice(0, 100),
          source: 'cold_call_import',
          status: 'new',
        });
      }
    });
    return rows;
  };

  const parsed = parseCsv(raw);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRaw(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parsed.length === 0) return;
    setImporting(true);
    try {
      await onImport(parsed);
      setRaw('');
      onClose();
    } finally {
      setImporting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="bulk-modal-title"
      className="w-[calc(100%-1.5rem)] max-w-lg m-auto rounded-3xl bg-[#0B1120] text-white border border-white/20 p-0 shadow-2xl max-h-[88dvh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h1 id="bulk-modal-title" className="text-lg font-black font-display inline-flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-300" />
            <span>Import Daily Call List</span>
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk importer"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Paste rows (<code>Name, Phone</code>) or upload a CSV from Google Sheets / <code>tn-lead-gen/output</code> to load your 40 daily calls in one tap.
        </p>

        <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-dashed border-white/25 text-xs font-mono cursor-pointer">
          <Upload className="w-4 h-4 text-sky-300" />
          <span>Choose CSV File</span>
          <input type="file" accept=".csv,.txt" onChange={handleFile} className="sr-only" />
        </label>

        <textarea
          rows={6}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder={'Apex Dental, 9876543210\nApex Gym, +91 9123456789'}
          className="w-full p-3 rounded-xl bg-black/40 border border-white/15 text-xs font-mono text-white"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-mono text-emerald-300">{parsed.length} ready</span>
          <button
            type="submit"
            disabled={importing || parsed.length === 0}
            className="px-5 py-3 min-h-[44px] rounded-2xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-slate-950 font-mono font-black text-xs uppercase cursor-pointer"
          >
            {importing ? 'Loading...' : `Add ${parsed.length} Calls`}
          </button>
        </div>
      </form>
    </dialog>
  );
}
