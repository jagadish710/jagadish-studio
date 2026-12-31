import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  ExternalLink,
  FolderGit2,
  Globe,
  KeyRound,
  Mail,
  Plus,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';

const TIER_OPTIONS = ['Starter Edge', 'Growth Engine', 'Custom Cloud', 'Software & AI App'];
const VAULT_STATUS = {
  live: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/40',
  handover_pending: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
  maintenance: 'bg-sky-400/20 text-sky-200 border-sky-400/40',
  archived: 'bg-white/10 text-slate-300 border-white/20',
};

function CopyChip({ k, copiedKey, onCopy, icon: Icon, label, value, sub }) {
  if (!value && !sub) return null;
  return (
    <button
      type="button"
      onClick={() => onCopy(k, value || sub)}
      className="text-left px-2.5 py-2 rounded-xl bg-black/30 hover:bg-white/10 border border-white/10 flex items-center justify-between gap-2 group cursor-pointer"
    >
      <div className="min-w-0">
        <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
          <Icon className="w-3 h-3 text-amber-300 shrink-0" />
          <span>{label}</span>
        </div>
        <div className="text-xs font-mono text-white truncate">{value || '—'}</div>
        {sub && <div className="text-[10px] font-mono text-sky-300 truncate">{sub}</div>}
      </div>
      {copiedKey === k ? (
        <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
      ) : (
        <Copy className="w-3.5 h-3.5 text-slate-500 group-hover:text-white shrink-0" />
      )}
    </button>
  );
}

/**
 * Delivered Client Handover & Account Emails Vault:
 * Keeps exact email IDs, org refs, GitHub repos, and domain providers handed over
 * per delivered project — never stores plain passwords.
 */
export default function ClientVaultView({ clients = [], onSaveClient, onDeleteClient }) {
  const [search, setSearch] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const dialogRef = useRef(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    client_name: '',
    project_domain: '',
    package_tier: 'Growth Engine',
    status: 'live',
    delivered_at: '',
    deal_value_inr: '',
    client_email: '',
    client_phone: '',
    vercel_email: '',
    vercel_project: '',
    supabase_email: '',
    supabase_ref: '',
    github_account: '',
    github_repo: '',
    domain_email: '',
    domain_provider: '',
    google_email: '',
    handover_notes: '',
  });
  const [saving, setSaving] = useState(false);

  const openModal = (client = null) => {
    setEditing(client);
    setForm({
      client_name: client?.client_name || '',
      project_domain: client?.project_domain || '',
      package_tier: client?.package_tier || 'Growth Engine',
      status: client?.status || 'live',
      delivered_at: client?.delivered_at || '',
      deal_value_inr: client?.deal_value_inr ? String(client.deal_value_inr) : '',
      client_email: client?.client_email || '',
      client_phone: client?.client_phone || '',
      vercel_email: client?.vercel_email || '',
      vercel_project: client?.vercel_project || '',
      supabase_email: client?.supabase_email || '',
      supabase_ref: client?.supabase_ref || '',
      github_account: client?.github_account || '',
      github_repo: client?.github_repo || '',
      domain_email: client?.domain_email || '',
      domain_provider: client?.domain_provider || '',
      google_email: client?.google_email || '',
      handover_notes: client?.handover_notes || '',
    });
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!form.client_name.trim()) return;
    setSaving(true);
    try {
      await onSaveClient({
        id: editing?.id || null,
        ...form,
        delivered_at: form.delivered_at || null,
        deal_value_inr: form.deal_value_inr ? Number(form.deal_value_inr) : null,
      });
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const copyVal = (key, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1500);
  };

  const filtered = clients.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [
      c.client_name, c.project_domain, c.client_email, c.vercel_email,
      c.supabase_email, c.github_account, c.domain_email, c.google_email,
    ].some((v) => v?.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="rounded-3xl p-4 sm:p-5 backdrop-blur-2xl bg-white/[0.07] border border-white/15 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-black font-display flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amber-300" />
              <span>Delivered Client Accounts Vault</span>
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-400/15 text-emerald-200 border border-emerald-400/30">
              Emails Only · No Passwords
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Client login emails, domains, repos, and project IDs per delivered site.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client or email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white placeholder:text-slate-400"
            />
          </div>
          <button
            type="button"
            onClick={() => openModal(null)}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        </div>
      </div>

      {/* Cards / Table Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl p-10 text-center backdrop-blur-2xl bg-white/[0.06] border border-white/15 text-sm text-slate-300">
          No delivered client records match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <article
              key={c.id}
              className="rounded-3xl p-5 backdrop-blur-2xl bg-white/[0.07] border border-white/15 space-y-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black font-display text-white">{c.client_name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${VAULT_STATUS[c.status] || VAULT_STATUS.live}`}>
                      {c.status}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/10 text-slate-200">
                      {c.package_tier}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs font-mono">
                    {c.project_domain && (
                      <a
                        href={c.project_domain.startsWith('http') ? c.project_domain : `https://${c.project_domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-300 hover:underline inline-flex items-center gap-1"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>{c.project_domain}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {c.delivered_at && <span className="text-slate-400">Delivered: {c.delivered_at}</span>}
                    {c.deal_value_inr ? <span className="text-emerald-300">₹{c.deal_value_inr.toLocaleString('en-IN')}</span> : null}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openModal(c)}
                    aria-label={`Edit ${c.client_name} handover accounts`}
                    className="p-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-200 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                  {confirmDeleteId === c.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteClient(c.id);
                        setConfirmDeleteId(null);
                      }}
                      className="px-2.5 py-2 rounded-xl bg-rose-600 text-white text-[10px] font-mono font-bold cursor-pointer"
                    >
                      Del
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(c.id)}
                      aria-label={`Delete ${c.client_name}`}
                      className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* 1-Tap Copy Account Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                <CopyChip k={`${c.id}-ce`} copiedKey={copiedKey} onCopy={copyVal} icon={Mail} label="Client Email" value={c.client_email} sub={c.client_phone} />
                <CopyChip k={`${c.id}-vc`} copiedKey={copiedKey} onCopy={copyVal} icon={Server} label="Vercel Email" value={c.vercel_email} sub={c.vercel_project} />
                <CopyChip k={`${c.id}-sb`} copiedKey={copiedKey} onCopy={copyVal} icon={Database} label="Supabase Email" value={c.supabase_email} sub={c.supabase_ref} />
                <CopyChip k={`${c.id}-gh`} copiedKey={copiedKey} onCopy={copyVal} icon={FolderGit2} label="GitHub Account" value={c.github_account} sub={c.github_repo} />
                <CopyChip k={`${c.id}-dm`} copiedKey={copiedKey} onCopy={copyVal} icon={Globe} label="Domain / DNS Email" value={c.domain_email} sub={c.domain_provider} />
                <CopyChip k={`${c.id}-gg`} copiedKey={copiedKey} onCopy={copyVal} icon={ShieldCheck} label="Google / GA4 Email" value={c.google_email} />
              </div>

              {c.handover_notes && (
                <p className="text-xs text-slate-300 bg-black/25 rounded-2xl px-3.5 py-2.5 border border-white/10">
                  {c.handover_notes}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Client Handover Account Modal */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="vault-modal-title"
        className="w-[calc(100%-1.5rem)] max-w-2xl m-auto rounded-3xl bg-[#0B1120] text-white border border-white/20 p-5 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h1 id="vault-modal-title" className="text-lg font-black font-display">
              {editing ? `Edit ${editing.client_name} Accounts` : 'Add Delivered Client Accounts'}
            </h1>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close client vault modal"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-mono text-slate-300 mb-1">Client / Business Name *</label>
              <input required value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div>
              <label className="block font-mono text-slate-300 mb-1">Live Domain</label>
              <input value={form.project_domain} onChange={(e) => setForm({ ...form, project_domain: e.target.value })} placeholder="example.com" className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div>
              <label className="block font-mono text-slate-300 mb-1">Package Tier</label>
              <select value={form.package_tier} onChange={(e) => setForm({ ...form, package_tier: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white">
                {TIER_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-mono text-slate-300 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white">
                <option value="live">Live &amp; Handed Over</option>
                <option value="handover_pending">Handover Pending</option>
                <option value="maintenance">Support / Add-ons</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-slate-300 mb-1">Customer Contact Email</label>
              <input type="email" value={form.client_email} onChange={(e) => setForm({ ...form, client_email: e.target.value })} placeholder="owner@business.com" className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div>
              <label className="block font-mono text-slate-300 mb-1">Customer Phone</label>
              <input value={form.client_phone} onChange={(e) => setForm({ ...form, client_phone: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>

            <div>
              <label className="block font-mono text-emerald-300 mb-1">Vercel Login Email</label>
              <input type="email" value={form.vercel_email} onChange={(e) => setForm({ ...form, vercel_email: e.target.value })} placeholder="client-vercel@gmail.com" className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div>
              <label className="block font-mono text-emerald-300 mb-1">Vercel Project Slug</label>
              <input value={form.vercel_project} onChange={(e) => setForm({ ...form, vercel_project: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>

            <div>
              <label className="block font-mono text-sky-300 mb-1">Supabase Login Email</label>
              <input type="email" value={form.supabase_email} onChange={(e) => setForm({ ...form, supabase_email: e.target.value })} placeholder="client-supabase@gmail.com" className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div>
              <label className="block font-mono text-sky-300 mb-1">Supabase Project Ref</label>
              <input value={form.supabase_ref} onChange={(e) => setForm({ ...form, supabase_ref: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>

            <div>
              <label className="block font-mono text-slate-300 mb-1">GitHub Account / Email</label>
              <input value={form.github_account} onChange={(e) => setForm({ ...form, github_account: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div>
              <label className="block font-mono text-slate-300 mb-1">GitHub Repo</label>
              <input value={form.github_repo} onChange={(e) => setForm({ ...form, github_repo: e.target.value })} placeholder="org/repo" className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>

            <div>
              <label className="block font-mono text-amber-300 mb-1">Domain / Cloudflare Email</label>
              <input type="email" value={form.domain_email} onChange={(e) => setForm({ ...form, domain_email: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div>
              <label className="block font-mono text-amber-300 mb-1">Registrar / DNS Provider</label>
              <input value={form.domain_provider} onChange={(e) => setForm({ ...form, domain_provider: e.target.value })} placeholder="Hostinger / Cloudflare" className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>

            <div>
              <label className="block font-mono text-slate-300 mb-1">Google Analytics / Search Email</label>
              <input type="email" value={form.google_email} onChange={(e) => setForm({ ...form, google_email: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-mono text-slate-300 mb-1">Delivered Date</label>
                <input type="date" value={form.delivered_at} onChange={(e) => setForm({ ...form, delivered_at: e.target.value })} className="w-full px-2.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white" />
              </div>
              <div>
                <label className="block font-mono text-slate-300 mb-1">Deal (INR)</label>
                <input type="number" min="0" value={form.deal_value_inr} onChange={(e) => setForm({ ...form, deal_value_inr: e.target.value })} className="w-full px-2.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-white" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Handover &amp; Recovery Notes (extra emails like Resend, Razorpay, Play Console — never store passwords!)
            </label>
            <textarea
              rows={2}
              value={form.handover_notes}
              onChange={(e) => setForm({ ...form, handover_notes: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.08] border border-white/15 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-mono font-black text-xs uppercase cursor-pointer"
          >
            {saving ? 'Saving Handover Record...' : 'Save Client Handover Record'}
          </button>
        </form>
      </dialog>
    </div>
  );
}
