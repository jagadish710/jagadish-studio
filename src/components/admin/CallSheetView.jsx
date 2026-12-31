import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Bot,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  MapPin,
  Phone,
  Radar,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import WhatsAppIcon from '../WhatsAppIcon';
import { MINDSET_OPTIONS, PIPELINE_STATUSES } from './LeadModal';

const MINDSET_MAP = Object.fromEntries(MINDSET_OPTIONS.map((m) => [m.id, m]));
const STATUS_MAP = Object.fromEntries(PIPELINE_STATUSES.map((s) => [s.id, s]));

const WEBSITE_LABELS = {
  NO_WEBSITE: { label: 'No Website', tone: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/40' },
  SOCIAL_OR_DIRECTORY: { label: 'Social / Dir', tone: 'bg-sky-400/20 text-sky-200 border-sky-400/40' },
  DIY_WEBSITE: { label: 'DIY Builder', tone: 'bg-amber-400/20 text-amber-200 border-amber-400/40' },
  BROKEN_SITE: { label: 'Site Broken', tone: 'bg-rose-400/20 text-rose-200 border-rose-400/40' },
  INSECURE_HTTP: { label: 'No SSL (HTTP)', tone: 'bg-orange-400/20 text-orange-200 border-orange-400/40' },
  ACTIVE_WEBSITE: { label: 'Has Website', tone: 'bg-white/10 text-slate-300 border-white/20' },
  OTHER: { label: 'Filtered', tone: 'bg-white/10 text-slate-400 border-white/15' },
};

function formatIstShort(iso) {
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

export default function CallSheetView({
  callSheet = [],
  renderNowMs,
  onDialCall,
  onQueueBot,
  onEditLead,
  onDeleteLead,
  onOpenBulkImport,
  onRunScraper,
}) {
  const [tierTab, setTierTab] = useState('qualified'); // 'qualified' | 'redesign' | 'unqualified' | 'all'
  const [websiteFilter, setWebsiteFilter] = useState('all'); // 'all' | 'NO_WEBSITE' | 'SOCIAL_OR_DIRECTORY' | 'DIY_WEBSITE' | 'BROKEN_OR_HTTP' | 'ACTIVE_WEBSITE'
  const [stageFilter, setStageFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Get New Leads Scraper Modal
  const scraperDialogRef = useRef(null);
  const [scraperOpen, setScraperOpen] = useState(false);
  const [scrapeQuery, setScrapeQuery] = useState('');
  const [scrapeBatch, setScrapeBatch] = useState(2);
  const [scraping, setScraping] = useState(false);
  const [scrapeResult, setScrapeResult] = useState(null);

  const openScraper = () => {
    setScrapeResult(null);
    setScraperOpen(true);
    scraperDialogRef.current?.showModal();
  };
  const closeScraper = () => {
    setScraperOpen(false);
    scraperDialogRef.current?.close();
  };

  const triggerScrape = async (e) => {
    e.preventDefault();
    setScraping(true);
    setScrapeResult(null);
    try {
      const res = await onRunScraper({
        query: scrapeQuery.trim() || undefined,
        batchSize: Number(scrapeBatch || 2),
        pages: 2,
      });
      setScrapeResult(res);
    } catch (err) {
      setScrapeResult({ error: err.message || 'Scraper failed' });
    } finally {
      setScraping(false);
    }
  };

  const facetCounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchSearch = (r) =>
      !q ||
      r.name?.toLowerCase().includes(q) ||
      r.phone?.toLowerCase().includes(q) ||
      r.city?.toLowerCase().includes(q) ||
      r.niche?.toLowerCase().includes(q) ||
      r.current_url?.toLowerCase().includes(q) ||
      r.reject_reason?.toLowerCase().includes(q) ||
      r.remarks?.toLowerCase().includes(q);
    const matchTier = (r) => tierTab === 'all' || r.qualification === tierTab;
    const matchWebsite = (r) =>
      websiteFilter === 'all'
        ? true
        : websiteFilter === 'BROKEN_OR_HTTP'
        ? ['BROKEN_SITE', 'INSECURE_HTTP'].includes(r.website_status)
        : r.website_status === websiteFilter;
    const matchStage = (r) => stageFilter === 'all' || r.call_status === stageFilter;
    const matchCity = (r) => cityFilter === 'all' || r.city === cityFilter;

    // 1. Tier totals across searched leads
    let qualified = 0;
    let redesign = 0;
    let unqualified = 0;
    let all = 0;

    // 2. Faceted Website Diagnosis counts (tier + stage + city + search)
    const website = {
      all: 0,
      NO_WEBSITE: 0,
      SOCIAL_OR_DIRECTORY: 0,
      DIY_WEBSITE: 0,
      BROKEN_OR_HTTP: 0,
      ACTIVE_WEBSITE: 0,
    };

    // 3. Faceted Stage counts (tier + website + city + search)
    const stage = { all: 0, pending: 0, contacted: 0, qualified: 0, idle: 0, won: 0, dropped: 0 };

    // 4. Faceted City counts (tier + website + stage + search)
    const cityMap = {};
    let cityTotal = 0;

    callSheet.forEach((r) => {
      if (!matchSearch(r)) return;
      all += 1;
      if (r.qualification === 'qualified') qualified += 1;
      else if (r.qualification === 'redesign') redesign += 1;
      else unqualified += 1;

      if (!matchTier(r)) return;

      if (matchStage(r) && matchCity(r)) {
        website.all += 1;
        if (['BROKEN_SITE', 'INSECURE_HTTP'].includes(r.website_status)) {
          website.BROKEN_OR_HTTP += 1;
        } else if (Object.hasOwn(website, r.website_status)) {
          website[r.website_status] += 1;
        }
      }

      if (matchWebsite(r) && matchCity(r)) {
        stage.all += 1;
        if (Object.hasOwn(stage, r.call_status)) {
          stage[r.call_status] += 1;
        }
      }

      if (matchWebsite(r) && matchStage(r)) {
        cityTotal += 1;
        if (r.city) cityMap[r.city] = (cityMap[r.city] || 0) + 1;
      }
    });

    const cities = Object.entries(cityMap).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

    return { qualified, redesign, unqualified, all, website, stage, cities, cityTotal };
  }, [callSheet, tierTab, websiteFilter, stageFilter, cityFilter, search]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return callSheet.filter((r) => {
      if (tierTab !== 'all' && r.qualification !== tierTab) return false;
      if (websiteFilter === 'BROKEN_OR_HTTP') {
        if (!['BROKEN_SITE', 'INSECURE_HTTP'].includes(r.website_status)) return false;
      } else if (websiteFilter !== 'all' && r.website_status !== websiteFilter) {
        return false;
      }
      if (stageFilter !== 'all' && r.call_status !== stageFilter) return false;
      if (cityFilter !== 'all' && r.city !== cityFilter) return false;
      if (!q) return true;
      return (
        r.name?.toLowerCase().includes(q) ||
        r.phone?.toLowerCase().includes(q) ||
        r.city?.toLowerCase().includes(q) ||
        r.niche?.toLowerCase().includes(q) ||
        r.current_url?.toLowerCase().includes(q) ||
        r.reject_reason?.toLowerCase().includes(q) ||
        r.remarks?.toLowerCase().includes(q)
      );
    });
  }, [callSheet, tierTab, websiteFilter, stageFilter, cityFilter, search]);

  const exportCsv = () => {
    const cols = [
      'score', 'qualification', 'website_status', 'name', 'phone', 'mobile_10d',
      'city', 'niche', 'rating', 'reviews', 'current_url', 'reject_reason',
      'call_status', 'mindset', 'remarks', 'follow_up_at', 'whatsapp_status',
    ];
    const body = filtered.map((r) =>
      cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','),
    );
    const blob = new Blob([[cols.join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merqurie-callsheet-${tierTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3.5">
      {/* Top Action Strip: Get New Leads + Tier Switcher + Filters */}
      <div className="rounded-3xl p-4 sm:p-5 backdrop-blur-2xl bg-white/[0.07] border border-white/15 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Qualified / Redesign / Unqualified Tabs */}
          <div role="group" aria-label="Lead qualification tiers" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'qualified', label: `Qualified (${facetCounts.qualified})` },
              { id: 'redesign', label: `DIY Redesign (${facetCounts.redesign})` },
              { id: 'unqualified', label: `Unqualified (${facetCounts.unqualified})` },
              { id: 'all', label: `All (${facetCounts.all})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tierTab === t.id}
                onClick={() => setTierTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold whitespace-nowrap cursor-pointer border ${
                  tierTab === t.id
                    ? 'bg-white text-slate-950 border-white shadow-sm'
                    : 'bg-white/[0.06] text-slate-300 border-white/15 hover:bg-white/15'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Primary Call Sheet Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openScraper}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 hover:brightness-110 text-slate-950 font-mono font-black text-xs inline-flex items-center gap-1.5 shadow-lg shadow-amber-400/20 cursor-pointer"
            >
              <Radar className="w-4 h-4" />
              <span>Get New Leads</span>
            </button>
            <button
              type="button"
              onClick={onOpenBulkImport}
              className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 font-mono font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden sm:inline">Import CSV</span>
            </button>
            <button
              type="button"
              onClick={exportCsv}
              aria-label="Export Call Sheet CSV"
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV</span>
            </button>
          </div>
        </div>

        {/* Website Status Filter Chips + Search + City */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div role="group" aria-label="Filter by website diagnosis" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: 'all', label: 'All Sites' },
              { id: 'NO_WEBSITE', label: 'No Website' },
              { id: 'SOCIAL_OR_DIRECTORY', label: 'Social / Dir Only' },
              { id: 'DIY_WEBSITE', label: 'DIY Builder' },
              { id: 'BROKEN_OR_HTTP', label: 'Broken / No SSL' },
              { id: 'ACTIVE_WEBSITE', label: 'Already Has Website' },
            ].map((wf) => (
              <button
                key={wf.id}
                type="button"
                aria-pressed={websiteFilter === wf.id}
                onClick={() => setWebsiteFilter(wf.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-mono font-semibold whitespace-nowrap border cursor-pointer ${
                  websiteFilter === wf.id
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                    : 'bg-black/25 text-slate-300 border-white/15 hover:bg-white/10'
                }`}
              >
                {wf.label} ({facetCounts.website[wf.id] ?? 0})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Search business, URL, note..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white placeholder:text-slate-400"
              />
            </div>

            <select
              aria-label="Filter by call status"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-mono text-white"
            >
              <option value="all">Stage: All ({facetCounts.stage.all})</option>
              <option value="pending">Pending ({facetCounts.stage.pending})</option>
              <option value="contacted">Contacted ({facetCounts.stage.contacted})</option>
              <option value="qualified">Qualified ({facetCounts.stage.qualified})</option>
              <option value="idle">Idle ({facetCounts.stage.idle})</option>
              <option value="won">Converted ({facetCounts.stage.won})</option>
              <option value="dropped">Dropped ({facetCounts.stage.dropped})</option>
            </select>

            {facetCounts.cities.length > 0 && (
              <select
                aria-label="Filter by city"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="hidden sm:block px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-mono text-white"
              >
                <option value="all">All Cities ({facetCounts.cityTotal})</option>
                {facetCounts.cities.map(([c, count]) => (
                  <option key={c} value={c}>{c} ({count})</option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl p-10 text-center backdrop-blur-2xl bg-white/[0.06] border border-white/15 space-y-3">
          <p className="text-sm text-slate-300">No Call Sheet rows match your current filters.</p>
          <button
            type="button"
            onClick={openScraper}
            className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
          >
            Run Cloud Scraper Now
          </button>
        </div>
      ) : (
        <>
          {/* DESKTOP HIGH-CRAFT SAAS TABLE (>= lg) */}
          <div className="hidden lg:block rounded-3xl overflow-hidden backdrop-blur-2xl bg-white/[0.06] border border-white/15 shadow-2xl">
            <div className="overflow-x-auto max-h-[68dvh]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-[#0A0F1F]/95 backdrop-blur border-b border-white/15 text-[11px] font-mono uppercase tracking-wider text-slate-300">
                  <tr>
                    <th className="py-3 px-4">Score / Rating</th>
                    <th className="py-3 px-4">Business &amp; Location</th>
                    <th className="py-3 px-4">Website Diagnosis</th>
                    <th className="py-3 px-4">Outcome &amp; Mindset</th>
                    <th className="py-3 px-4">Remarks / Reminder</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs">
                  {filtered.map((item) => {
                    const digits = (item.mobile_10d ? `91${item.mobile_10d}` : item.phone || '').replace(/[^\d]/g, '');
                    const wsObj = WEBSITE_LABELS[item.website_status] || WEBSITE_LABELS.OTHER;
                    const stObj = STATUS_MAP[item.call_status] || { label: item.call_status, tone: 'bg-white/10 text-slate-200 border-white/20' };
                    const mindObj = MINDSET_MAP[item.mindset];
                    const isOverdue =
                      item.follow_up_at &&
                      new Date(item.follow_up_at).getTime() <= renderNowMs &&
                      !['won', 'dropped'].includes(item.call_status);

                    return (
                      <tr key={item.id} className="hover:bg-white/[0.04] transition-colors align-top">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span className="inline-flex items-center justify-center w-9 h-7 rounded-lg bg-amber-400/15 border border-amber-300/35 font-mono font-black text-amber-300">
                              {item.score || '—'}
                            </span>
                            {item.rating ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-300">
                                <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                                {item.rating} ({item.reviews})
                              </span>
                            ) : null}
                          </div>
                        </td>

                        <td className="py-3 px-4 max-w-[260px]">
                          <div className="font-bold text-sm text-white truncate">{item.name}</div>
                          <div className="text-[11px] font-mono text-amber-200 mt-0.5">{item.phone || 'No phone'}</div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span>{item.city || 'TN'} · {item.niche}</span>
                          </div>
                        </td>

                        <td className="py-3 px-4 max-w-[240px]">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${wsObj.tone}`}>
                            {wsObj.label}
                          </span>
                          <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                            {item.reject_reason || item.website_note}
                          </p>
                          {item.current_url && (
                            <a
                              href={item.current_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-mono text-sky-300 hover:underline inline-flex items-center gap-1 mt-0.5 truncate max-w-[210px]"
                            >
                              <Globe className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.current_url}</span>
                            </a>
                          )}
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex flex-col items-start gap-1">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase ${stObj.tone}`}>
                              {stObj.label}
                            </span>
                            {mindObj && mindObj.id !== 'neutral' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/10 text-slate-200">
                                {mindObj.emoji} {mindObj.label}
                              </span>
                            )}
                            {item.whatsapp_status === 'queued' && (
                              <button
                                type="button"
                                onClick={() => onQueueBot(item)}
                                title="Click to cancel WhatsApp queue"
                                className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 hover:bg-rose-500/30 text-emerald-200 hover:text-rose-200 border border-emerald-400/40 hover:border-rose-400/50 cursor-pointer"
                              >
                                Queued ×
                              </button>
                            )}
                            {item.call_count > 0 && (
                              <span className="text-[10px] font-mono text-slate-400">{item.call_count}x called</span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 max-w-[220px]">
                          <p className="text-slate-200 line-clamp-2">{item.remarks || '—'}</p>
                          {item.follow_up_at && (
                            <p className={`text-[10px] font-mono mt-1 inline-flex items-center gap-1 ${isOverdue ? 'text-rose-300 font-bold' : 'text-amber-300'}`}>
                              <Bell className="w-3 h-3" />
                              <span>{formatIstShort(item.follow_up_at)}</span>
                            </p>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {digits.length >= 7 && (
                              <>
                                <a
                                  href={`tel:${digits}`}
                                  onClick={() => onDialCall(item)}
                                  title="Call & log +1 call"
                                  className="p-2 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/35 text-sky-200"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                                <a
                                  href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${item.name}! Jagadish here from Merqurie (merqurie.com).`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Open in WhatsApp"
                                  className="p-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5 fill-white" />
                                </a>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => onQueueBot(item)}
                              title={item.whatsapp_status === 'queued' ? 'Cancel WhatsApp Queue' : 'Queue WhatsApp Bot'}
                              aria-label={item.whatsapp_status === 'queued' ? `Cancel WhatsApp queue for ${item.name}` : `Queue WhatsApp bot for ${item.name}`}
                              className={`p-2 rounded-lg border cursor-pointer ${
                                item.whatsapp_status === 'queued'
                                  ? 'bg-emerald-400/25 border-emerald-300 text-emerald-200'
                                  : item.whatsapp_status === 'sent'
                                  ? 'bg-emerald-950 border-emerald-500/40 text-emerald-300'
                                  : 'bg-white/10 border-white/15 text-slate-300'
                              }`}
                            >
                              <Bot className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditLead(item)}
                              title="Edit outcome, mindset, remarks & reminder"
                              className="p-2 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-200 cursor-pointer"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                            </button>
                            {item.maps_url && (
                              <a
                                href={item.maps_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open Google Maps listing"
                                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {confirmDeleteId === item.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteLead(item.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1.5 rounded-lg bg-rose-600 text-white text-[10px] font-mono font-bold cursor-pointer"
                              >
                                Del
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                title="Delete lead"
                                className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-200 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE MINIMALIST ICON-FIRST CARDS (< lg) */}
          <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((item) => {
              const digits = (item.mobile_10d ? `91${item.mobile_10d}` : item.phone || '').replace(/[^\d]/g, '');
              const wsObj = WEBSITE_LABELS[item.website_status] || WEBSITE_LABELS.OTHER;
              const stObj = STATUS_MAP[item.call_status] || { label: item.call_status, tone: 'bg-white/10 text-slate-200 border-white/20' };
              const mindObj = MINDSET_MAP[item.mindset];

              return (
                <article
                  key={item.id}
                  className="rounded-2xl p-3.5 bg-white/[0.06] border border-white/15 backdrop-blur-xl space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{item.name}</h3>
                      <p className="text-[11px] font-mono text-slate-300 truncate">
                        {item.phone || 'No phone'} · {item.city || item.niche}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border shrink-0 ${wsObj.tone}`}>
                      {wsObj.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                    {item.score > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/35">
                        Score {item.score}
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full border ${stObj.tone}`}>{stObj.label}</span>
                    {mindObj && mindObj.id !== 'neutral' && (
                      <span className="px-2 py-0.5 rounded-full bg-white/10">{mindObj.emoji} {mindObj.label}</span>
                    )}
                    {item.whatsapp_status === 'queued' && (
                      <button
                        type="button"
                        onClick={() => onQueueBot(item)}
                        className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 cursor-pointer"
                      >
                        WA Queued ×
                      </button>
                    )}
                  </div>

                  {(item.reject_reason || item.remarks) && (
                    <p className="text-xs text-slate-300 line-clamp-1">{item.remarks || item.reject_reason}</p>
                  )}

                  <div className="pt-1.5 border-t border-white/10 flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      {digits.length >= 7 && (
                        <>
                          <a
                            href={`tel:${digits}`}
                            onClick={() => onDialCall(item)}
                            aria-label={`Call ${item.name}`}
                            className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-200"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                          <a
                            href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${item.name}! Jagadish from Merqurie.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${item.name}`}
                            className="w-10 h-10 rounded-xl bg-[#16A34A] flex items-center justify-center"
                          >
                            <WhatsAppIcon className="w-4 h-4 fill-white" />
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => onQueueBot(item)}
                        aria-label={item.whatsapp_status === 'queued' ? 'Cancel WhatsApp queue' : 'Queue WhatsApp Bot'}
                        title={item.whatsapp_status === 'queued' ? 'Cancel WhatsApp Queue' : 'Queue WhatsApp Bot'}
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer ${
                          item.whatsapp_status === 'queued'
                            ? 'bg-emerald-400/25 border-emerald-300 text-emerald-200'
                            : 'bg-white/10 border-white/15 text-slate-300'
                        }`}
                      >
                        <Bot className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditLead(item)}
                      aria-label={`Edit ${item.name}`}
                      className="h-10 px-3 rounded-xl bg-amber-400/20 border border-amber-300/35 text-amber-200 text-xs font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Log</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* GET NEW LEADS CLOUD SCRAPER MODAL */}
      <dialog
        ref={scraperDialogRef}
        closedby="any"
        aria-labelledby="scraper-modal-title"
        className="w-[calc(100%-1.5rem)] max-w-md m-auto rounded-3xl bg-[#0B1120] text-white border border-white/20 p-5 sm:p-6 shadow-2xl"
      >
        {scraperOpen && (
          <form onSubmit={triggerScrape} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h1 id="scraper-modal-title" className="text-lg font-black font-display inline-flex items-center gap-2">
                <Radar className="w-5 h-5 text-amber-300" />
                <span>Get Fresh Leads</span>
              </h1>
              <button
                type="button"
                onClick={closeScraper}
                aria-label="Close scraper modal"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Fetch fresh Google Maps businesses, check their live websites, and sort them by opportunity.
            </p>

            <div>
              <label htmlFor="scrape-query" className="block text-[11px] font-mono text-slate-300 mb-1">
                Custom Search (optional — blank rotates next city niche)
              </label>
              <input
                id="scrape-query"
                value={scrapeQuery}
                onChange={(e) => setScrapeQuery(e.target.value)}
                placeholder="e.g. dental clinic in Chennai"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.08] border border-white/15 text-sm text-white"
              />
            </div>

            {!scrapeQuery.trim() && (
              <div>
                <label htmlFor="scrape-batch" className="block text-[11px] font-mono text-slate-300 mb-1">
                  Auto-Batch Size (TN Niches per Run)
                </label>
                <select
                  id="scrape-batch"
                  value={scrapeBatch}
                  onChange={(e) => setScrapeBatch(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-xs font-mono text-white"
                >
                  <option value={1}>1 Niche (~40 places)</option>
                  <option value={2}>2 Niches (~80 places)</option>
                  <option value={3}>3 Niches (~120 places)</option>
                </select>
              </div>
            )}

            {scrapeResult && (
              <div
                className={`p-3 rounded-2xl text-xs border ${
                  scrapeResult.error
                    ? 'bg-rose-500/20 border-rose-400/40 text-rose-100'
                    : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                }`}
              >
                {scrapeResult.error ? (
                  <div className="space-y-1.5">
                    <p className="font-bold">{scrapeResult.error}</p>
                    <p className="text-[11px] text-rose-200">
                      Add <code>SERPER_API_KEY</code> under Supabase → Edge Functions → Secrets, or import your local CSV!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-bold">Scrape Complete ({scrapeResult.rawCount} scanned)</p>
                    <p className="font-mono text-[11px]">
                      +{scrapeResult.addedQualified} Qualified · +{scrapeResult.addedRedesign} Redesign · +{scrapeResult.addedUnqualified} Unqualified · {scrapeResult.skippedDupes} Dupes skipped
                    </p>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={scraping}
              className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-mono font-black text-xs uppercase cursor-pointer"
            >
              {scraping ? 'Scraping & Checking Websites...' : 'Fetch & Classify New Leads'}
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}
