'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { PlatformStore, AuditLead, AdvisoryLead, LeadDossier } from '@/lib/store';
import TrafficRadarTab from '@/components/admin/TrafficRadarTab';
import SocialTrackerTab from '@/components/admin/SocialTrackerTab';
import { autoExcludeAdminBrowser } from '@/lib/firstPartyAnalytics';

type AdminTab = 'pipeline' | 'recruiting' | 'inquiries' | 'traffic' | 'social' | 'settings';
type PipelineFilter = 'all' | 'action_needed' | 'booked' | 'showed' | 'closed' | 'filtered';
type InquiryFilter = 'invest' | 'speaking' | 'media' | 'podcast' | 'subscribers';

interface SystemHealth {
  sqliteActive: boolean;
  resendConfigured: boolean;
  alertRecipients: string[];
  bookingUrlConfigured: boolean;
  bookingWebhookSecretConfigured: boolean;
  cronSecretConfigured: boolean;
  webhookConfigured: boolean;
  ipinfoConfigured: boolean;
  rdapFallbackActive?: boolean;
  clarityConfigured: boolean;
  rb2bConfigured?: boolean;
  warmlyConfigured?: boolean;
  metaTestEventCodeSet: boolean;
  capiLedger?: {
    sentLast7d: number;
    retryPending: number;
    failedPermanent: number;
  };
}

interface MetaCampaignRow {
  id: string;
  name: string;
  status: string;
  daily_budget?: string;
  objective?: string;
  insights?: {
    data?: Array<{
      spend?: string;
      impressions?: string;
      clicks?: string;
      cpc?: string;
      ctr?: string;
    }>;
  };
}

interface MetaApiStatus {
  isConnected: boolean;
  hasPixel: boolean;
  pixelId: string | null;
  adAccountId: string | null;
  liveCampaigns?: MetaCampaignRow[];
  live30dSpend?: number;
  apiError?: string | null;
}

interface UnifiedPipelineLead {
  id: string;
  collection: 'auditLeads' | 'advisoryLeads';
  sourceLabel: string;
  name: string;
  email: string;
  phone?: string;
  company: string;
  role: string;
  arr: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  city?: string;
  region?: string;
  countryCode?: string;
  primaryBottleneck?: string;
  notes: string;
  interests?: string[];
  qualified: boolean;
  utmSource?: string;
  utmCampaign?: string;
  utmContent?: string;
  selfReportedSource?: string;
  status: string;
  closedValue?: number;
  first30DayCash?: number;
  bookedSlot?: string;
  speedToLeadEmailSent?: boolean;
  scheduledEmailIds?: string[];
  cancelledEmailIds?: string[];
  bookedReminderEmailId?: string;
  bookedReminderEmailIds?: string[];
  capiEventsSent?: string[];
  diagnosticScore?: number;
  dossier?: LeadDossier;
  preCallNote?: string;
  preCallNoteAt?: string;
  createdAt: string;
}

function normalizeUnifiedLeads(
  auditLeads: AuditLead[] = [],
  advisoryLeads: AdvisoryLead[] = []
): UnifiedPipelineLead[] {
  const auditItems: UnifiedPipelineLead[] = auditLeads.map((l) => ({
    id: l.id,
    collection: 'auditLeads',
    sourceLabel: l.sourceFunnel || '/audit',
    name: l.name,
    email: l.email,
    phone: l.phone,
    company: l.company || 'Not provided',
    role: l.role || '',
    arr: l.arr || '',
    websiteUrl: l.websiteUrl,
    linkedinUrl: l.linkedinUrl,
    city: l.city,
    region: l.region,
    countryCode: l.countryCode,
    primaryBottleneck: l.primaryBottleneck,
    notes: l.bottleneck || '',
    qualified: Boolean(l.qualifiedForCapi),
    utmSource: l.utmSource,
    utmCampaign: l.utmCampaign,
    utmContent: l.utmContent,
    selfReportedSource: l.selfReportedSource,
    status: l.status,
    closedValue: l.closedValue,
    first30DayCash: l.first30DayCash,
    bookedSlot: l.bookedSlot,
    speedToLeadEmailSent: l.speedToLeadEmailSent,
    scheduledEmailIds: l.scheduledEmailIds,
    cancelledEmailIds: l.cancelledEmailIds,
    bookedReminderEmailId: l.bookedReminderEmailId,
    bookedReminderEmailIds: l.bookedReminderEmailIds,
    capiEventsSent: l.capiEventsSent,
    diagnosticScore: l.diagnosticScore,
    dossier: l.dossier,
    preCallNote: l.preCallNote,
    preCallNoteAt: l.preCallNoteAt,
    createdAt: l.createdAt,
  }));

  // Deduplicate legacy mirrored `adv_paid_*` records that already exist in auditLeads
  const auditEmailSet = new Set(auditLeads.map((a) => a.email.trim().toLowerCase()));
  const advisoryItems: UnifiedPipelineLead[] = advisoryLeads
    .filter((a) => {
      if (a.id.startsWith('adv_paid_') && auditEmailSet.has(a.email.trim().toLowerCase())) {
        return false;
      }
      return true;
    })
    .map((a) => ({
      id: a.id,
      collection: 'advisoryLeads',
      sourceLabel: '/advisory',
      name: a.name,
      email: a.email,
      phone: a.phone,
      company: a.company || 'Not provided',
      role: a.role || '',
      arr: a.arr || '',
      websiteUrl: a.websiteUrl,
      linkedinUrl: a.linkedinUrl,
      city: a.city,
      region: a.region,
      countryCode: a.countryCode,
      primaryBottleneck: a.interests?.length ? a.interests.join(', ') : undefined,
      notes: a.message || '',
      interests: a.interests,
      qualified: !a.arr.includes('Under $500K'),
      utmSource: a.utmSource,
      utmCampaign: a.utmCampaign,
      utmContent: a.utmContent,
      selfReportedSource: a.selfReportedSource,
      status: a.status,
      closedValue: a.closedValue,
      first30DayCash: a.first30DayCash,
      bookedSlot: a.bookedSlot,
      scheduledEmailIds: a.scheduledEmailIds,
      cancelledEmailIds: a.cancelledEmailIds,
      bookedReminderEmailId: a.bookedReminderEmailId,
      bookedReminderEmailIds: a.bookedReminderEmailIds,
      capiEventsSent: a.capiEventsSent,
      dossier: a.dossier,
      preCallNote: a.preCallNote,
      preCallNoteAt: a.preCallNoteAt,
      createdAt: a.createdAt,
    }));

  return [...auditItems, ...advisoryItems].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1
  );
}

function formatStageBadge(lead: UnifiedPipelineLead): { label: string; cls: string } {
  switch (lead.status) {
    case 'closed_won':
      return {
        label: `Closed Won ($${(lead.closedValue || 0).toLocaleString()})`,
        cls: 'bg-emerald-900 text-white border-emerald-900',
      };
    case 'showed':
      return {
        label: 'Showed',
        cls: 'bg-[#141413] text-[#faf9f5] border-[#141413]',
      };
    case 'booked_call':
      return {
        label: 'Booked Call',
        cls: 'bg-sky-900 text-white border-sky-900',
      };
    case 'in_pipeline':
      return {
        label: 'In Pipeline',
        cls: 'bg-sky-50 text-sky-900 border-sky-200',
      };
    case 'contacted':
      return {
        label: 'Contacted',
        cls: 'bg-[#f0eee6] text-[#141413] border-[#141413]/15',
      };
    case 'no_show':
      return {
        label: 'No-Show',
        cls: 'bg-amber-50 text-amber-900 border-amber-300',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        cls: 'bg-amber-50 text-amber-900 border-amber-300',
      };
    case 'disqualified':
      return {
        label: 'Disqualified',
        cls: 'bg-stone-100 text-stone-600 border-stone-200',
      };
    case 'archived':
      return {
        label: 'Archived',
        cls: 'bg-stone-100 text-stone-500 border-stone-200',
      };
    default:
      return lead.qualified
        ? {
            label: 'Qualified — Needs Booking',
            cls: 'bg-emerald-50 text-emerald-900 border-emerald-200',
          }
        : {
            label: 'Early Stage (<$500K)',
            cls: 'bg-[#f0eee6] text-[#6b665e] border-[#141413]/10',
          };
  }
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [store, setStore] = useState<PlatformStore | null>(null);
  const [currentAdminEmail, setCurrentAdminEmail] = useState<string | null>(null);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('pipeline');

  // Pipeline state
  const [pipelineFilter, setPipelineFilter] = useState<PipelineFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [capiFiringId, setCapiFiringId] = useState<string | null>(null);
  const [openScriptLeadId, setOpenScriptLeadId] = useState<string | null>(null);
  const [openDossierLeadId, setOpenDossierLeadId] = useState<string | null>(null);
  const [openMoreStageLeadId, setOpenMoreStageLeadId] = useState<string | null>(null);
  const [openWonLeadId, setOpenWonLeadId] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showCampaignRows, setShowCampaignRows] = useState(false);

  // Recruiting & Inquiries sub-tabs
  const [talentSubTab, setTalentSubTab] = useState<'employers' | 'candidates'>('employers');
  const [inquirySubTab, setInquirySubTab] = useState<InquiryFilter>('speaking');

  // Traffic Radar Drawer handoff
  const [inspectLeadId, setInspectLeadId] = useState<string | null>(null);

  // Meta API & Funnel Settings
  const [metaApiStatus, setMetaApiStatus] = useState<MetaApiStatus | null>(null);
  const [vslUrlInput, setVslUrlInput] = useState('');
  const [confirmedVideoInput, setConfirmedVideoInput] = useState('');
  const [bookingUrlInput, setBookingUrlInput] = useState('');
  const [webhookUrlInput, setWebhookUrlInput] = useState('');
  const [clarityIdInput, setClarityIdInput] = useState('');
  const [ipinfoTokenInput, setIpinfoTokenInput] = useState('');
  const [rb2bKeyInput, setRb2bKeyInput] = useState('');
  const [warmlyClientIdInput, setWarmlyClientIdInput] = useState('');
  const [adSpendInput, setAdSpendInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);
  const [testingAlert, setTestingAlert] = useState(false);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      setCopiedKey(null);
    }
  };

  const fetchStore = useCallback(async () => {
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setStore(data);
        setCurrentAdminEmail(
          typeof data.currentAdminEmail === 'string' ? data.currentAdminEmail : null
        );
        if (data.systemHealth) {
          setSystemHealth(data.systemHealth);
        }
        if (data.funnelSettings) {
          setVslUrlInput(data.funnelSettings.vslEmbedUrl || '');
          setConfirmedVideoInput(data.funnelSettings.confirmedVideoUrl || '');
          setBookingUrlInput(data.funnelSettings.bookingEmbedUrl || '');
          setWebhookUrlInput(data.funnelSettings.leadWebhookUrl || '');
          setClarityIdInput(data.funnelSettings.clarityProjectId || '');
          setIpinfoTokenInput(data.funnelSettings.ipinfoToken || '');
          setRb2bKeyInput(data.funnelSettings.rb2bKey || '');
          setWarmlyClientIdInput(data.funnelSettings.warmlyClientId || '');
          setAdSpendInput(
            data.funnelSettings.monthlyAdSpend ? String(data.funnelSettings.monthlyAdSpend) : ''
          );
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    autoExcludeAdminBrowser();
    fetchStore();
    fetch('/api/meta/campaigns', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => setMetaApiStatus(data))
      .catch(() => {});
  }, [fetchStore]);

  const updateStatus = async (collection: string, id: string, status: string) => {
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection, id, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const deleteItem = async (collection: string, id: string) => {
    const res = await fetch(
      `/api/admin?collection=${encodeURIComponent(collection)}&id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleFireScheduleCapi = async (leadId: string) => {
    setCapiFiringId(leadId);
    try {
      const res = await fetch('/api/meta/capi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'book_call',
          leadId,
          fromAdmin: true,
          bookedSlot: 'Marked Booked in Admin',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setStore(data.store);
      }
    } finally {
      setCapiFiringId(null);
    }
  };

  const handleFireShowedCapi = async (leadId: string) => {
    setCapiFiringId(leadId);
    try {
      const res = await fetch('/api/meta/capi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mark_showed',
          leadId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setStore(data.store);
      }
    } finally {
      setCapiFiringId(null);
    }
  };

  const handleFireCloseDealCapi = async (
    leadId: string,
    contractValue: number,
    tierLabel: string
  ) => {
    setCapiFiringId(leadId);
    try {
      const res = await fetch('/api/meta/capi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'close_deal',
          leadId,
          contractValue,
          tierLabel,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setStore(data.store);
      }
    } finally {
      setCapiFiringId(null);
    }
  };

  const handleCancelLeadSequence = async (leadId: string) => {
    setCapiFiringId(leadId);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel_lead_sequence', leadId }),
      });
      if (res.ok) {
        const data = await res.json();
        setStore(data.store);
      }
    } finally {
      setCapiFiringId(null);
    }
  };

  const handleSaveFunnelSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_funnel_settings',
          vslEmbedUrl: vslUrlInput,
          confirmedVideoUrl: confirmedVideoInput,
          bookingEmbedUrl: bookingUrlInput,
          leadWebhookUrl: webhookUrlInput,
          clarityProjectId: clarityIdInput,
          ipinfoToken: ipinfoTokenInput,
          rb2bKey: rb2bKeyInput,
          warmlyClientId: warmlyClientIdInput,
          monthlyAdSpend: Number(adSpendInput) || 0,
        }),
      });
      if (res.ok) {
        try {
          sessionStorage.removeItem('slc_clarity_id_v1');
          sessionStorage.removeItem('slc_visitor_id_v1');
        } catch {
          // ignore storage errors
        }
        await fetchStore();
        setSettingsSavedMsg('Saved live to /data volume — active immediately.');
        setTimeout(() => setSettingsSavedMsg(null), 4000);
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTestAlert = async () => {
    setTestingAlert(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test_lead_webhook' }),
      });
      const data = await res.json();
      setSettingsSavedMsg(
        data.success
          ? 'Test alert delivered to admin email (and Slack webhook if set).'
          : 'Alert failed — verify RESEND_API_KEY or webhook URL.'
      );
      setTimeout(() => setSettingsSavedMsg(null), 4500);
    } finally {
      setTestingAlert(false);
    }
  };

  const exportCsv = (filename: string, rows: Record<string, unknown>[]) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csvContent = [
      headers.join(','),
      ...rows.map((r) =>
        headers
          .map((h) => {
            const val = r[h];
            const str = Array.isArray(val) ? val.join('; ') : String(val ?? '');
            return `"${str.replace(/"/g, '""')}"`;
          })
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const unifiedPipeline = useMemo(
    () => normalizeUnifiedLeads(store?.auditLeads, store?.advisoryLeads),
    [store?.auditLeads, store?.advisoryLeads]
  );

  const filteredPipeline = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedPipeline.filter((lead) => {
      if (pipelineFilter === 'action_needed') {
        if (
          !lead.qualified ||
          !['new', 'contacted', 'in_pipeline', 'no_show', 'cancelled'].includes(lead.status)
        ) {
          return false;
        }
      } else if (pipelineFilter === 'booked') {
        if (lead.status !== 'booked_call') return false;
      } else if (pipelineFilter === 'showed') {
        if (lead.status !== 'showed') return false;
      } else if (pipelineFilter === 'closed') {
        if (lead.status !== 'closed_won') return false;
      } else if (pipelineFilter === 'filtered') {
        if (lead.qualified && !['disqualified', 'archived'].includes(lead.status)) return false;
      }

      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.notes.toLowerCase().includes(q) ||
        (lead.primaryBottleneck || '').toLowerCase().includes(q) ||
        (lead.utmSource || '').toLowerCase().includes(q) ||
        (lead.utmCampaign || '').toLowerCase().includes(q)
      );
    });
  }, [unifiedPipeline, pipelineFilter, searchQuery]);

  if (loading || !store) {
    return (
      <div className="min-h-screen bg-[#faf9f5] pt-36 px-6 text-center text-[#141413]">
        <div className="text-xs text-[#6b665e]">Loading Revenue &amp; Funnel Desk...</div>
      </div>
    );
  }

  // Funnel economics across the unified pipeline
  const qualifiedLeads = unifiedPipeline.filter((l) => l.qualified);
  const bookedLeads = unifiedPipeline.filter((l) =>
    ['booked_call', 'showed', 'no_show', 'closed_won'].includes(l.status)
  );
  const showedLeads = unifiedPipeline.filter((l) => ['showed', 'closed_won'].includes(l.status));
  const closedLeads = unifiedPipeline.filter((l) => l.status === 'closed_won');
  const actionNeededCount = unifiedPipeline.filter(
    (l) =>
      l.qualified &&
      ['new', 'contacted', 'in_pipeline', 'no_show', 'cancelled'].includes(l.status)
  ).length;

  const totalTcv = closedLeads.reduce((s, l) => s + (l.closedValue || 0), 0);
  const cash30d = closedLeads.reduce(
    (sum, l) =>
      sum +
      (l.first30DayCash ||
        ((l.closedValue || 0) >= 50000
          ? 10000
          : (l.closedValue || 0) >= 15000
          ? 5000
          : 3000)),
    0
  );

  const manualSpend = Number(store.funnelSettings?.monthlyAdSpend || 0);
  const liveMetaSpend = Number(metaApiStatus?.live30dSpend || 0);
  const effectiveSpend = manualSpend > 0 ? manualSpend : liveMetaSpend;
  const costPerQual =
    effectiveSpend > 0 && qualifiedLeads.length > 0
      ? Math.round(effectiveSpend / qualifiedLeads.length)
      : null;
  const costPerShow =
    effectiveSpend > 0 && showedLeads.length > 0
      ? Math.round(effectiveSpend / showedLeads.length)
      : null;
  const roas30d =
    effectiveSpend > 0 && cash30d > 0 ? (cash30d / effectiveSpend).toFixed(1) : null;
  const pct = (num: number, den: number) =>
    den > 0 ? `${Math.round((num / den) * 100)}%` : '—';

  const recruitingCount = store.talentEmployers.length + store.talentCandidates.length;
  const investLeads = store.investLeads || [];
  const inquiriesCount =
    investLeads.length +
    store.speakingLeads.length +
    store.mediaLeads.length +
    store.podcastLeads.length +
    store.subscribers.length;

  const setupWarnings: string[] = [];
  if (systemHealth && !systemHealth.bookingUrlConfigured) {
    setupWarnings.push('Booking calendar URL is not set (qualified leads fall back to manual email)');
  }
  if (systemHealth && !systemHealth.sqliteActive) {
    setupWarnings.push('First-party SQLite store is unavailable');
  }
  if (systemHealth && systemHealth.metaTestEventCodeSet) {
    setupWarnings.push('META_TEST_EVENT_CODE is still set in production');
  }

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#141413] pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#141413]/[0.09]">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 text-xs text-[#6b665e] mb-1.5">
              {currentAdminEmail && <span>{currentAdminEmail}</span>}
              {currentAdminEmail && <span className="text-[#141413]/20">&middot;</span>}
              <Link href="/" className="hover:text-[#141413] underline underline-offset-4">
                View Site ↗
              </Link>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#141413]">
              Revenue &amp; Funnel Desk
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchStore}
              className="px-3.5 py-2 rounded-lg border border-[#141413]/15 hover:border-[#141413]/40 bg-white text-xs font-medium text-[#141413] cursor-pointer transition-colors"
            >
              Refresh ↻
            </button>
            <Link
              href="/audit"
              className="px-3.5 py-2 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium transition-colors"
            >
              Open /audit ↗
            </Link>
            <button
              type="button"
              onClick={async () => {
                await fetch('/api/unlock', { method: 'DELETE' });
                router.replace('/unlock');
                router.refresh();
              }}
              className="px-3 py-2 rounded-lg text-xs text-[#6b665e] hover:text-[#141413] cursor-pointer transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto gap-1.5 py-4 border-b border-[#141413]/[0.09] mb-7 no-scrollbar">
          {[
            { id: 'pipeline', label: `Pipeline (${unifiedPipeline.length})` },
            { id: 'recruiting', label: `Recruiting (${recruitingCount})` },
            { id: 'inquiries', label: `Inquiries (${inquiriesCount})` },
            { id: 'traffic', label: 'Traffic' },
            { id: 'social', label: 'Social' },
            {
              id: 'settings',
              label: setupWarnings.length > 0 ? `Settings (${setupWarnings.length})` : 'Settings',
            },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-[#faf9f5]'
                    : 'bg-transparent text-[#3d3a34] hover:bg-[#f0eee6] hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* TAB 1: UNIFIED INTERNAL FUNNEL PIPELINE (/audit + /advisory) */}
        {/* ============================================================ */}
        {activeTab === 'pipeline' && (
          <div className="space-y-7">
            {/* Compact Actionable Setup Banner (disappears when everything is configured) */}
            {setupWarnings.length > 0 && (
              <div className="rounded-xl bg-[#f0eee6] border border-[#141413]/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#141413]">
                    Funnel setup attention needed
                  </div>
                  <ul className="text-xs text-[#3d3a34] space-y-0.5">
                    {setupWarnings.map((w) => (
                      <li key={w}>• {w}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="shrink-0 px-4 py-2 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer transition-colors"
                >
                  Open Funnel Settings →
                </button>
              </div>
            )}

            {/* 5-Card Funnel Economics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="text-xs text-[#6b665e] mb-1.5">Qualified ($500K+)</div>
                <div className="text-2xl sm:text-3xl font-serif text-[#141413]">
                  {qualifiedLeads.length}{' '}
                  <span className="text-xs font-sans text-[#6b665e]">
                    ({pct(qualifiedLeads.length, unifiedPipeline.length)})
                  </span>
                </div>
                <div className="text-xs text-[#6b665e] mt-1">
                  {costPerQual
                    ? `$${costPerQual.toLocaleString()} / qual`
                    : `${actionNeededCount} awaiting booking`}
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="text-xs text-[#6b665e] mb-1.5">Booked Calls</div>
                <div className="text-2xl sm:text-3xl font-serif text-[#141413]">
                  {bookedLeads.length}{' '}
                  <span className="text-xs font-sans text-[#6b665e]">
                    ({pct(bookedLeads.length, qualifiedLeads.length)})
                  </span>
                </div>
                <div className="text-xs text-[#6b665e] mt-1">
                  {Math.max(0, qualifiedLeads.length - bookedLeads.length)} unbooked qualified
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="text-xs text-[#6b665e] mb-1.5">Show Rate</div>
                <div className="text-2xl sm:text-3xl font-serif text-[#141413]">
                  {showedLeads.length}{' '}
                  <span className="text-xs font-sans text-[#6b665e]">
                    ({pct(showedLeads.length, bookedLeads.length)})
                  </span>
                </div>
                <div className="text-xs text-[#6b665e] mt-1">
                  {costPerShow
                    ? `$${costPerShow.toLocaleString()} / show`
                    : `${unifiedPipeline.filter((l) => l.status === 'no_show').length} no-shows`}
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="text-xs text-[#6b665e] mb-1.5">Closed Won</div>
                <div className="text-2xl sm:text-3xl font-serif text-[#141413]">
                  {closedLeads.length}{' '}
                  <span className="text-xs font-sans text-[#6b665e]">
                    ({pct(closedLeads.length, showedLeads.length)})
                  </span>
                </div>
                <div className="text-xs text-[#6b665e] mt-1">
                  ${totalTcv.toLocaleString()} total TCV
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] col-span-2 lg:col-span-1">
                <div className="text-xs text-emerald-800 font-medium mb-1.5">30-Day Cash</div>
                <div className="text-2xl sm:text-3xl font-serif text-[#141413]">
                  ${cash30d.toLocaleString()}
                </div>
                <div className="text-xs text-[#6b665e] mt-1">
                  {roas30d
                    ? `${roas30d}x cash ROAS`
                    : effectiveSpend > 0
                    ? `$${effectiveSpend.toLocaleString()} spend tracked`
                    : 'Set spend or connect ads'}
                </div>
              </div>
            </div>

            {/* Unified Meta Ads & CAPI Status Strip */}
            {metaApiStatus && (
              <div className="rounded-xl bg-white border border-[#141413]/[0.09] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#3d3a34]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#141413]">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          metaApiStatus.hasPixel &&
                          !systemHealth?.metaTestEventCodeSet &&
                          !metaApiStatus.apiError
                            ? 'bg-emerald-600'
                            : 'bg-amber-500'
                        }`}
                      />
                      Meta Ads &amp; CAPI
                    </span>
                    {metaApiStatus.isConnected && !metaApiStatus.apiError && (
                      <>
                        <span className="text-[#141413]/20">&middot;</span>
                        <span>
                          30d Spend:{' '}
                          <strong className="text-[#141413]">
                            ${(metaApiStatus.live30dSpend || 0).toLocaleString()}
                          </strong>
                        </span>
                      </>
                    )}
                    {systemHealth?.capiLedger && systemHealth.capiLedger.sentLast7d > 0 && (
                      <>
                        <span className="text-[#141413]/20">&middot;</span>
                        <span className="text-[#6b665e]">
                          {systemHealth.capiLedger.sentLast7d} CAPI events (7d)
                        </span>
                      </>
                    )}
                    {systemHealth?.capiLedger && systemHealth.capiLedger.retryPending > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-900 font-medium text-[11px]">
                        {systemHealth.capiLedger.retryPending} retry queued
                      </span>
                    )}
                    {metaApiStatus.apiError && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[11px]">
                        {/ads_read|ads_management|#200/i.test(metaApiStatus.apiError)
                          ? 'CAPI Live · Connect ads_read token to sync 30d spend'
                          : `Meta notice: ${metaApiStatus.apiError.slice(0, 80)}`}
                      </span>
                    )}
                  </div>

                  {metaApiStatus.liveCampaigns && metaApiStatus.liveCampaigns.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowCampaignRows((v) => !v)}
                      className="text-xs font-medium text-[#3d3a34] hover:text-[#141413] underline underline-offset-4 cursor-pointer"
                    >
                      {showCampaignRows
                        ? 'Hide Campaigns'
                        : `View ${metaApiStatus.liveCampaigns.length} Campaigns`}
                    </button>
                  )}
                </div>

                {showCampaignRows &&
                  metaApiStatus.liveCampaigns &&
                  metaApiStatus.liveCampaigns.length > 0 && (
                    <div className="mt-3.5 pt-3.5 border-t border-[#141413]/[0.08] overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-[#6b665e] border-b border-[#141413]/[0.08]">
                            <th className="py-2 pr-4 font-medium">Campaign</th>
                            <th className="py-2 pr-4 font-medium">Status</th>
                            <th className="py-2 pr-4 font-medium">30d Spend</th>
                            <th className="py-2 pr-4 font-medium">Clicks</th>
                            <th className="py-2 font-medium">CPC / CTR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141413]/[0.06]">
                          {metaApiStatus.liveCampaigns.map((c) => {
                            const ins = c.insights?.data?.[0];
                            return (
                              <tr key={c.id}>
                                <td className="py-2.5 pr-4 font-medium text-[#141413]">
                                  {c.name}
                                </td>
                                <td className="py-2.5 pr-4 text-[#6b665e]">{c.status}</td>
                                <td className="py-2.5 pr-4 font-mono">
                                  ${Number(ins?.spend || 0).toLocaleString()}
                                </td>
                                <td className="py-2.5 pr-4 font-mono">
                                  {Number(ins?.clicks || 0).toLocaleString()}
                                </td>
                                <td className="py-2.5 font-mono text-[#6b665e]">
                                  {ins?.cpc ? `$${Number(ins.cpc).toFixed(2)}` : '—'} /{' '}
                                  {ins?.ctr ? `${Number(ins.ctr).toFixed(2)}%` : '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
            )}

            {/* Pipeline Filter Pills + Search + Unified Export Menu */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All (${unifiedPipeline.length})` },
                    { id: 'action_needed', label: `Follow-Up (${actionNeededCount})` },
                    { id: 'booked', label: `Booked (${bookedLeads.length})` },
                    { id: 'showed', label: `Showed (${showedLeads.length})` },
                    { id: 'closed', label: `Won (${closedLeads.length})` },
                    { id: 'filtered', label: 'Early Stage' },
                  ] as Array<{ id: PipelineFilter; label: string }>
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPipelineFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      pipelineFilter === f.id
                        ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                        : 'bg-white text-[#3d3a34] border-[#141413]/12 hover:border-[#141413]/35'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search leads..."
                  className="w-full sm:w-52 bg-white border border-[#141413]/14 rounded-lg px-3.5 py-2 text-xs text-[#141413] placeholder:text-[#6b665e] focus:outline-none focus:border-[#141413]"
                />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowExportMenu((v) => !v)}
                    className="shrink-0 px-3.5 py-2 rounded-lg border border-[#141413]/14 hover:border-[#141413]/40 bg-white text-xs font-medium text-[#141413] cursor-pointer"
                  >
                    Export ▾
                  </button>
                  {showExportMenu && (
                    <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white border border-[#141413]/14 shadow-lg py-1.5 z-20 text-xs">
                      {unifiedPipeline.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowExportMenu(false);
                            exportCsv(
                              'slc-pipeline.csv',
                              unifiedPipeline as unknown as Record<string, unknown>[]
                            );
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-[#faf9f5] text-[#141413] font-medium cursor-pointer"
                        >
                          Full Pipeline CSV ↓
                        </button>
                      )}
                      <div className="px-3.5 pt-2 pb-1 text-[10px] font-medium uppercase tracking-wider text-[#6b665e] border-t border-[#141413]/[0.06] mt-1">
                        Meta Custom Audiences
                      </div>
                      <a
                        href="/api/admin/meta-audiences?segment=exclusions"
                        onClick={() => setShowExportMenu(false)}
                        className="block px-3.5 py-1.5 hover:bg-[#faf9f5] text-[#3d3a34]"
                      >
                        Exclusions List CSV ↓
                      </a>
                      <a
                        href="/api/admin/meta-audiences?segment=qualified_seed"
                        onClick={() => setShowExportMenu(false)}
                        className="block px-3.5 py-1.5 hover:bg-[#faf9f5] text-[#3d3a34]"
                      >
                        Qualified Lookalike Seed CSV ↓
                      </a>
                      <a
                        href="/api/admin/meta-audiences?segment=newsletter_seed"
                        onClick={() => setShowExportMenu(false)}
                        className="block px-3.5 py-1.5 hover:bg-[#faf9f5] text-[#3d3a34]"
                      >
                        Newsletter Seed CSV ↓
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Unified Lead List */}
            {filteredPipeline.length === 0 ? (
              <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-10 text-center">
                <p className="font-serif text-xl text-[#141413] mb-1">
                  No leads in this view yet
                </p>
                <p className="text-xs text-[#6b665e]">
                  New inquiries and calendar bookings appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPipeline.map((lead) => {
                  const stage = formatStageBadge(lead);
                  const reminderCount =
                    lead.bookedReminderEmailIds && lead.bookedReminderEmailIds.length > 0
                      ? lead.bookedReminderEmailIds.length
                      : lead.bookedReminderEmailId
                      ? 1
                      : 0;
                  const pendingEmails =
                    (lead.scheduledEmailIds?.length || 0) + reminderCount;
                  const capiCount = lead.capiEventsSent?.length || 0;
                  const automationSummaryParts: string[] = [];
                  if (lead.bookedSlot) automationSummaryParts.push(`Call: ${lead.bookedSlot}`);
                  if (reminderCount > 0) {
                    automationSummaryParts.push(
                      reminderCount >= 2 ? 'T-24h & T-3h reminders armed' : 'Call reminder armed'
                    );
                  } else if (lead.scheduledEmailIds && lead.scheduledEmailIds.length > 0) {
                    automationSummaryParts.push(
                      `Drip active (${lead.scheduledEmailIds.length} queued)`
                    );
                  } else if (lead.cancelledEmailIds && lead.cancelledEmailIds.length > 0) {
                    automationSummaryParts.push('Drip stopped');
                  } else if (lead.speedToLeadEmailSent) {
                    automationSummaryParts.push('Auto-email sent');
                  }
                  if (capiCount > 0) {
                    automationSummaryParts.push(
                      `${capiCount} CAPI ${capiCount === 1 ? 'event' : 'events'} synced`
                    );
                  }

                  const recoverHref = `mailto:${lead.email}?subject=${encodeURIComponent(
                    lead.status === 'no_show'
                      ? `missed you (${lead.company})`
                      : `Re: ${lead.company} / Scott Leese`
                  )}&body=${encodeURIComponent(
                    lead.status === 'no_show'
                      ? `Hey ${lead.name.split(' ')[0]},\n\nLooks like we missed each other today. Totally get how chaotic founder weeks get.\n\nIf you want to grab another 20-minute slot, my calendar is here${bookingUrlInput ? `: ${bookingUrlInput}` : ''}. Or just reply with a couple times that work.\n\n- Scott`
                      : `Hey ${lead.name.split(' ')[0]},\n\nSaw your note about ${lead.company}. If you closed the page before grabbing a time${bookingUrlInput ? `, here's my calendar: ${bookingUrlInput}` : ''}, just reply with a couple times that work this week.\n\n- Scott`
                  )}`;

                  return (
                    <div
                      key={`${lead.collection}:${lead.id}`}
                      className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5"
                    >
                      {/* Top Row */}
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-serif text-xl text-[#141413]">
                              {lead.name}
                            </span>
                            <span className="text-sm text-[#3d3a34] font-medium">
                              &middot; {lead.company}
                            </span>
                            {lead.arr && (
                              <span className="px-2 py-0.5 rounded-md bg-[#141413] text-[#faf9f5] text-[11px] font-medium">
                                {lead.arr}
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${stage.cls}`}
                            >
                              {stage.label}
                            </span>
                          </div>

                          <div className="text-xs text-[#6b665e] flex flex-wrap items-center gap-x-2 gap-y-1">
                            {lead.role && <span>{lead.role}</span>}
                            {lead.role && <span>&middot;</span>}
                            <span className="text-[#141413]">{lead.email}</span>
                            {lead.phone && (
                              <>
                                <span>&middot;</span>
                                <span>{lead.phone}</span>
                              </>
                            )}
                            {lead.websiteUrl && (
                              <>
                                <span>&middot;</span>
                                <a
                                  href={lead.websiteUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-[#141413]"
                                >
                                  {lead.websiteUrl.replace(/^https?:\/\//i, '')}
                                </a>
                              </>
                            )}
                            {lead.linkedinUrl && (
                              <>
                                <span>&middot;</span>
                                <a
                                  href={lead.linkedinUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-sky-900"
                                >
                                  LinkedIn ↗
                                </a>
                              </>
                            )}
                            {(lead.city || lead.region) && (
                              <>
                                <span>&middot;</span>
                                <span>
                                  {[lead.city, lead.region, lead.countryCode]
                                    .filter(Boolean)
                                    .join(', ')}
                                </span>
                              </>
                            )}
                            <span>&middot;</span>
                            <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
                            {lead.utmSource && lead.utmSource !== 'direct' && (
                              <span className="px-1.5 py-0.5 rounded bg-[#f0eee6] font-mono text-[10px] text-[#3d3a34]">
                                {lead.utmSource}
                                {lead.utmCampaign ? `/${lead.utmCampaign}` : ''}
                              </span>
                            )}
                          </div>

                          {(lead.primaryBottleneck || lead.notes) && (
                            <p className="text-sm text-[#3d3a34] leading-relaxed pt-1 whitespace-pre-wrap">
                              {lead.primaryBottleneck && (
                                <span className="inline-block mr-2 px-2 py-0.5 rounded bg-[#faf9f5] border border-[#141413]/12 text-[11px] font-medium text-[#141413] align-middle">
                                  {lead.primaryBottleneck}
                                </span>
                              )}
                              {lead.notes}
                            </p>
                          )}

                          {lead.preCallNote && (
                            <div className="mt-1.5 rounded-lg bg-emerald-50/70 border border-emerald-200 px-3.5 py-2 text-xs text-emerald-950">
                              <span className="font-semibold">Pre-Call Priority: </span>
                              {lead.preCallNote}
                            </div>
                          )}

                          {/* Compact Automation & CAPI Summary Line */}
                          {automationSummaryParts.length > 0 && (
                            <div
                              title={lead.capiEventsSent?.join(' · ') || undefined}
                              className="text-[11px] text-[#6b665e] flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5"
                            >
                              {automationSummaryParts.map((part, idx) => (
                                <span key={idx} className="inline-flex items-center gap-2">
                                  {idx > 0 && <span className="text-[#141413]/20">&middot;</span>}
                                  <span>{part}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Top-Right Utility Controls */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setInspectLeadId(lead.id);
                              setActiveTab('traffic');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#141413]/14 hover:border-[#141413]/40 bg-[#faf9f5] text-xs font-medium text-[#141413] cursor-pointer"
                          >
                            Journey
                          </button>
                          <a
                            href={`mailto:${lead.email}?subject=${encodeURIComponent(
                              `Re: ${lead.company} — Scott Leese Consulting`
                            )}`}
                            className="px-3.5 py-1.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium transition-colors"
                          >
                            Reply ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => deleteItem(lead.collection, lead.id)}
                            className="px-2 py-1.5 text-xs text-[#6b665e] hover:text-[#141413] cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* Stage-Aware Next-Step Actions + Quiet More Menu */}
                      <div className="pt-3 border-t border-[#141413]/[0.08] flex flex-wrap items-center gap-2">
                        {['new', 'contacted', 'in_pipeline'].includes(lead.status) && (
                          <>
                            <button
                              type="button"
                              disabled={capiFiringId === lead.id}
                              onClick={() => handleFireScheduleCapi(lead.id)}
                              className="px-3 py-1 rounded-md bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer disabled:opacity-50"
                            >
                              Mark Booked
                            </button>
                            {lead.qualified && (
                              <a
                                href={recoverHref}
                                className="px-2.5 py-1 rounded-md border border-[#141413]/20 hover:border-[#141413] bg-white text-[#141413] text-xs font-medium"
                              >
                                Recover Booking →
                              </a>
                            )}
                          </>
                        )}

                        {lead.status === 'booked_call' && (
                          <>
                            <button
                              type="button"
                              disabled={capiFiringId === lead.id}
                              onClick={() => handleFireShowedCapi(lead.id)}
                              className="px-3 py-1 rounded-md bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer disabled:opacity-50"
                            >
                              Mark Showed
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(lead.collection, lead.id, 'no_show')}
                              className="px-2.5 py-1 rounded-md border border-amber-300 hover:border-amber-600 bg-amber-50 text-amber-900 text-xs cursor-pointer"
                            >
                              No-Show
                            </button>
                          </>
                        )}

                        {lead.status === 'showed' && (
                          <div className="relative">
                            <button
                              type="button"
                              disabled={capiFiringId === lead.id}
                              onClick={() =>
                                setOpenWonLeadId((prev) => (prev === lead.id ? null : lead.id))
                              }
                              className="px-3 py-1 rounded-md bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                            >
                              Mark Closed Won ▾
                            </button>
                            {openWonLeadId === lead.id && (
                              <div className="absolute left-0 mt-1.5 w-52 rounded-xl bg-white border border-[#141413]/14 shadow-lg py-1 z-20 text-xs">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenWonLeadId(null);
                                    handleFireCloseDealCapi(lead.id, 9000, 'Starter ($3K/mo x 3mo)');
                                  }}
                                  className="w-full text-left px-3.5 py-2 hover:bg-emerald-50 text-emerald-950 font-medium cursor-pointer"
                                >
                                  Starter — $9,000
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenWonLeadId(null);
                                    handleFireCloseDealCapi(lead.id, 15000, 'RevOps ($5K/mo x 3mo)');
                                  }}
                                  className="w-full text-left px-3.5 py-2 hover:bg-emerald-50 text-emerald-950 font-medium cursor-pointer"
                                >
                                  RevOps — $15,000
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenWonLeadId(null);
                                    handleFireCloseDealCapi(
                                      lead.id,
                                      60000,
                                      'Complete ($10K/mo x 6mo)'
                                    );
                                  }}
                                  className="w-full text-left px-3.5 py-2 hover:bg-emerald-50 text-emerald-950 font-medium cursor-pointer"
                                >
                                  Complete — $60,000
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {['no_show', 'cancelled'].includes(lead.status) && (
                          <>
                            {lead.qualified && (
                              <a
                                href={recoverHref}
                                className="px-3 py-1 rounded-md bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium"
                              >
                                {lead.status === 'no_show'
                                  ? 'Recover No-Show →'
                                  : 'Recover Booking →'}
                              </a>
                            )}
                            <button
                              type="button"
                              disabled={capiFiringId === lead.id}
                              onClick={() => handleFireScheduleCapi(lead.id)}
                              className="px-2.5 py-1 rounded-md border border-[#141413]/15 hover:border-[#141413] bg-white text-[#141413] text-xs cursor-pointer"
                            >
                              Mark Rebooked
                            </button>
                          </>
                        )}

                        {/* All Secondary Stage Overrides + Stop Drip */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMoreStageLeadId((prev) => (prev === lead.id ? null : lead.id))
                            }
                            className="px-2.5 py-1 rounded-md border border-[#141413]/14 hover:border-[#141413] bg-[#faf9f5] text-[#3d3a34] text-xs cursor-pointer"
                          >
                            More ▾
                          </button>
                          {openMoreStageLeadId === lead.id && (
                            <div className="absolute left-0 mt-1.5 w-52 rounded-xl bg-white border border-[#141413]/14 shadow-lg py-1.5 z-20 text-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMoreStageLeadId(null);
                                  handleFireScheduleCapi(lead.id);
                                }}
                                className="w-full text-left px-3.5 py-1.5 hover:bg-[#faf9f5] text-[#141413] cursor-pointer"
                              >
                                Booked (fires CAPI)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMoreStageLeadId(null);
                                  handleFireShowedCapi(lead.id);
                                }}
                                className="w-full text-left px-3.5 py-1.5 hover:bg-[#faf9f5] text-[#141413] cursor-pointer"
                              >
                                Showed (fires CAPI)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMoreStageLeadId(null);
                                  updateStatus(lead.collection, lead.id, 'no_show');
                                }}
                                className="w-full text-left px-3.5 py-1.5 hover:bg-[#faf9f5] text-[#3d3a34] cursor-pointer"
                              >
                                No-Show
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMoreStageLeadId(null);
                                  updateStatus(lead.collection, lead.id, 'disqualified');
                                }}
                                className="w-full text-left px-3.5 py-1.5 hover:bg-[#faf9f5] text-[#6b665e] cursor-pointer"
                              >
                                Disqualify
                              </button>
                              <div className="border-t border-[#141413]/[0.06] my-1" />
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMoreStageLeadId(null);
                                  handleFireCloseDealCapi(lead.id, 9000, 'Starter ($3K/mo x 3mo)');
                                }}
                                className="w-full text-left px-3.5 py-1.5 hover:bg-emerald-50 text-emerald-900 font-medium cursor-pointer"
                              >
                                Won Starter ($9K)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMoreStageLeadId(null);
                                  handleFireCloseDealCapi(lead.id, 15000, 'RevOps ($5K/mo x 3mo)');
                                }}
                                className="w-full text-left px-3.5 py-1.5 hover:bg-emerald-50 text-emerald-900 font-medium cursor-pointer"
                              >
                                Won RevOps ($15K)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMoreStageLeadId(null);
                                  handleFireCloseDealCapi(
                                    lead.id,
                                    60000,
                                    'Complete ($10K/mo x 6mo)'
                                  );
                                }}
                                className="w-full text-left px-3.5 py-1.5 hover:bg-emerald-50 text-emerald-900 font-medium cursor-pointer"
                              >
                                Won Complete ($60K)
                              </button>
                              {pendingEmails > 0 && (
                                <>
                                  <div className="border-t border-[#141413]/[0.06] my-1" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMoreStageLeadId(null);
                                      handleCancelLeadSequence(lead.id);
                                    }}
                                    className="w-full text-left px-3.5 py-1.5 hover:bg-amber-50 text-amber-900 cursor-pointer"
                                  >
                                    Stop Drip ({pendingEmails} queued)
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="ml-auto flex items-center gap-1.5">
                          {lead.dossier && (
                            <button
                              type="button"
                              onClick={() =>
                                setOpenDossierLeadId((prev) => (prev === lead.id ? null : lead.id))
                              }
                              className={`px-2.5 py-1 rounded-md border text-xs cursor-pointer transition-colors ${
                                openDossierLeadId === lead.id
                                  ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                                  : 'border-[#141413]/20 hover:border-[#141413] bg-[#faf9f5] text-[#141413] font-medium'
                              }`}
                            >
                              {openDossierLeadId === lead.id ? 'Hide Dossier' : 'Dossier'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setOpenScriptLeadId((prev) => (prev === lead.id ? null : lead.id))
                            }
                            className="px-2.5 py-1 rounded-md border border-[#141413]/15 hover:border-[#141413] bg-white text-[#3d3a34] text-xs cursor-pointer"
                          >
                            {openScriptLeadId === lead.id ? 'Hide Scripts' : 'Scripts'}
                          </button>
                        </div>
                      </div>

                      {/* Two-Sided Executive Pre-Call Advisor Dossier */}
                      {openDossierLeadId === lead.id && lead.dossier && (
                        <div className="pt-4 border-t border-[#141413]/[0.08] rounded-lg bg-[#faf9f5] p-4 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs font-medium text-[#141413]">
                              Pre-Call Advisor Briefing &middot; {lead.company}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <a
                                href={lead.dossier.linkedinLeadersSearchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-0.5 rounded bg-white border border-[#141413]/15 hover:border-[#141413] text-[#141413] font-medium"
                              >
                                Find Execs on LinkedIn ↗
                              </a>
                              <a
                                href={lead.dossier.linkedinCompanySearchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-0.5 rounded bg-white border border-[#141413]/15 hover:border-[#141413] text-[#3d3a34]"
                              >
                                LinkedIn Company ↗
                              </a>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                            <div className="rounded-lg bg-white border border-[#141413]/[0.09] p-3.5 space-y-2.5">
                              <div className="text-[11px] font-medium uppercase tracking-wider text-[#6b665e]">
                                Public Site Facts
                              </div>
                              {lead.dossier.domain ? (
                                <div className="space-y-1">
                                  <div className="font-medium text-[#141413]">
                                    {lead.dossier.siteTitle || lead.dossier.domain}
                                  </div>
                                  {lead.dossier.siteDescription && (
                                    <p className="text-[#3d3a34] leading-relaxed">
                                      {lead.dossier.siteDescription}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="text-[#6b665e]">
                                  No corporate domain provided (freemail or missing website).
                                </p>
                              )}

                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {lead.dossier.detectedStack.length > 0 ? (
                                  lead.dossier.detectedStack.map((tool) => (
                                    <span
                                      key={tool}
                                      className="px-2 py-0.5 rounded bg-[#f0eee6] text-[#141413] text-[11px] font-medium"
                                    >
                                      {tool}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-[11px] text-[#6b665e]">
                                    No public GTM tags detected on homepage
                                  </span>
                                )}
                                {lead.dossier.hasCareersSignal && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-medium">
                                    Active Careers / Hiring Link
                                  </span>
                                )}
                              </div>

                              <div className="pt-2 border-t border-[#141413]/[0.07]">
                                <div className="text-[11px] text-[#6b665e] mb-0.5">
                                  Matched Proof Case Study
                                </div>
                                <Link
                                  href={`/case-studies/${lead.dossier.recommendedCaseStudy.slug}`}
                                  target="_blank"
                                  className="font-medium text-[#141413] underline"
                                >
                                  {lead.dossier.recommendedCaseStudy.company}:{' '}
                                  {lead.dossier.recommendedCaseStudy.headline}
                                </Link>
                              </div>
                            </div>

                            <div className="rounded-lg bg-white border border-[#141413]/[0.09] p-3.5 space-y-2.5">
                              <div className="text-[11px] font-medium uppercase tracking-wider text-[#6b665e]">
                                Hypotheses &amp; Discovery Questions
                              </div>
                              {lead.dossier.hypotheses.length > 0 && (
                                <ul className="space-y-1.5 text-[#3d3a34] leading-relaxed">
                                  {lead.dossier.hypotheses.map((h, i) => (
                                    <li key={i} className="rounded bg-[#faf9f5] px-2.5 py-1.5">
                                      {h}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              {lead.dossier.discoveryQuestions.length > 0 && (
                                <div className="pt-1 space-y-1">
                                  <div className="text-[11px] font-medium text-[#141413]">
                                    3 Questions to Open With:
                                  </div>
                                  <ol className="list-decimal list-inside space-y-1 text-[#3d3a34]">
                                    {lead.dossier.discoveryQuestions.map((q, i) => (
                                      <li key={i}>{q}</li>
                                    ))}
                                  </ol>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Personalized Loom + Follow-Up Scripts Drawer */}
                      {openScriptLeadId === lead.id &&
                        (() => {
                          const firstName = lead.name.split(' ')[0] || 'there';
                          const focus = lead.primaryBottleneck || 'GTM & RevOps scaling';
                          const calLine = bookingUrlInput
                            ? `Here's my direct 20-min link: ${bookingUrlInput}`
                            : 'Reply with two 20-min windows that work this week.';
                          const scripts = [
                            {
                              key: `${lead.id}_loom`,
                              label: 'Minute 15 · 60-Second Custom Loom',
                              subject: `60s note on ${lead.company}`,
                              body: `Hey ${firstName}, pulled up ${lead.websiteUrl || lead.company} after seeing your note (${lead.arr || 'B2B team'}, focus: ${focus}). One immediate thing I noticed: [insert 1 specific observation]. Before you hire another rep or burn another quarter on ${focus.toLowerCase()}, happy to spend 20 minutes walking through what I'd fix in Weeks 1 and 2. ${calLine} - Scott`,
                            },
                            {
                              key: `${lead.id}_day2`,
                              label: 'Day 2 · Hire vs. Undefined Job',
                              subject: `before the next sales hire at ${lead.company}`,
                              body: `Hey ${firstName},\n\nSaw your note for ${lead.company} (${focus}). Almost every team at this stage runs into the exact same trap: repeatability lives in the founder's head, not in the company. So when a hire misses, nobody knows if it was the person or an undefined job.\n\nDataFlik came to us at $2M ARR with that exact problem. Six months later they were on a $6.9M ARR trajectory.\n\nWorth 20 minutes to look at what's actually stalling ${lead.company} right now? ${calLine}\n\n- Scott`,
                            },
                            {
                              key: `${lead.id}_day5`,
                              label: 'Day 5 · 5 Pipeline Questions',
                              subject: `5 questions about ${lead.company}'s pipeline`,
                              body: `Hey ${firstName},\n\nMost teams tell us board forecasting has turned into spreadsheet theater and reps hate the CRM. My team steps inside revenue orgs every week to rebuild stages, routing, and reporting while coaching calls live.\n\nThe work starts right away instead of burning six months searching for a full-time hire.\n\nIf you want to pressure-test your next 90 days live, ${calLine}\n\n- Scott`,
                            },
                            {
                              key: `${lead.id}_day9`,
                              label: 'Day 9 · Clean Final Note',
                              subject: `${lead.company}`,
                              body: `Hey ${firstName},\n\nWon't keep filling up your inbox after this one. Timing is half of everything when you're running a team and trying to hit a number at the same time.\n\nWhenever ${focus.toLowerCase()} jumps back to the top of the list, my calendar is always here. ${calLine}\n\nGood luck with the rest of the quarter.\n\n- Scott`,
                            },
                          ];

                          return (
                            <div className="pt-4 border-t border-[#141413]/[0.08] rounded-lg bg-[#faf9f5] p-4 space-y-3">
                              <div className="text-xs font-medium text-[#141413]">
                                Outreach &amp; Recovery Scripts · {lead.company}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {scripts.map((s) => (
                                  <div
                                    key={s.key}
                                    className="rounded-lg bg-white border border-[#141413]/[0.09] p-3.5 flex flex-col justify-between gap-2.5"
                                  >
                                    <div>
                                      <div className="text-[11px] font-medium text-[#6b665e] mb-1.5">
                                        {s.label}
                                      </div>
                                      <p className="text-xs text-[#3d3a34] whitespace-pre-line leading-relaxed">
                                        {s.body}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2 pt-2 border-t border-[#141413]/[0.07]">
                                      <button
                                        type="button"
                                        onClick={() => copyText(s.key, s.body)}
                                        className="px-2.5 py-1 rounded-md border border-[#141413]/15 hover:border-[#141413] text-xs text-[#141413] cursor-pointer"
                                      >
                                        {copiedKey === s.key ? 'Copied ✓' : 'Copy'}
                                      </button>
                                      <a
                                        href={`mailto:${lead.email}?subject=${encodeURIComponent(
                                          s.subject
                                        )}&body=${encodeURIComponent(s.body)}`}
                                        className="px-2.5 py-1 rounded-md bg-[#141413] text-[#faf9f5] text-xs"
                                      >
                                        Open Email →
                                      </a>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: RECRUITING CRM (EMPLOYERS & CANDIDATE BENCH)          */}
        {/* ============================================================ */}
        {activeTab === 'recruiting' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTalentSubTab('employers')}
                  className={`px-4 py-2 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    talentSubTab === 'employers'
                      ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                      : 'bg-white text-[#3d3a34] border-[#141413]/14 hover:border-[#141413]'
                  }`}
                >
                  Companies Hiring ({store.talentEmployers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTalentSubTab('candidates')}
                  className={`px-4 py-2 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    talentSubTab === 'candidates'
                      ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                      : 'bg-white text-[#3d3a34] border-[#141413]/14 hover:border-[#141413]'
                  }`}
                >
                  Candidate Bench ({store.talentCandidates.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  talentSubTab === 'employers'
                    ? exportCsv(
                        'slc-talent-employers.csv',
                        store.talentEmployers as unknown as Record<string, unknown>[]
                      )
                    : exportCsv(
                        'slc-talent-candidates.csv',
                        store.talentCandidates as unknown as Record<string, unknown>[]
                      )
                }
                className="shrink-0 px-3.5 py-2 rounded-lg border border-[#141413]/14 hover:border-[#141413] bg-white text-xs font-medium cursor-pointer"
              >
                Export {talentSubTab === 'employers' ? 'Employers' : 'Candidates'} CSV ↓
              </button>
            </div>

            {talentSubTab === 'employers' ? (
              store.talentEmployers.length === 0 ? (
                <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-12 text-center">
                  <p className="font-serif text-xl text-[#141413] mb-1.5">
                    No employer hiring requests yet
                  </p>
                  <p className="text-xs text-[#6b665e]">
                    Hiring briefs submitted on <code className="font-mono">/talent</code> land here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {store.talentEmployers.map((emp) => (
                    <div
                      key={emp.id}
                      className="rounded-xl border border-[#141413]/[0.09] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#141413]/[0.08]">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-xl font-serif text-[#141413]">{emp.company}</span>
                            <span className="px-2.5 py-0.5 rounded-md bg-[#f0eee6] text-xs font-medium text-[#141413]">
                              {emp.arrStage}
                            </span>
                          </div>
                          <div className="text-xs text-[#6b665e] mt-1">
                            {emp.name} ({emp.email}) &middot; {emp.website} &middot; {emp.linkedin}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={emp.status}
                            onChange={(e) =>
                              updateStatus('talentEmployers', emp.id, e.target.value)
                            }
                            className="px-3 py-1.5 rounded-lg text-xs border border-[#141413]/15 bg-[#faf9f5] text-[#141413]"
                          >
                            <option value="new">New</option>
                            <option value="matching">Matching</option>
                            <option value="introduced">Introduced</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setInspectLeadId(emp.id);
                              setActiveTab('traffic');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#141413]/14 bg-[#faf9f5] text-xs font-medium cursor-pointer"
                          >
                            Journey
                          </button>
                          <a
                            href={`mailto:${emp.email}?subject=Scott%20Leese%20Consulting%20Recruiting%20%E2%80%94%20${encodeURIComponent(
                              emp.company
                            )}`}
                            className="px-3.5 py-1.5 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium"
                          >
                            Email Founder ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => deleteItem('talentEmployers', emp.id)}
                            className="text-xs text-[#6b665e] hover:text-[#141413] px-2 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {emp.rolesNeeded?.length > 0 && (
                        <div className="flex flex-wrap gap-2 my-3.5">
                          {emp.rolesNeeded.map((r) => (
                            <span
                              key={r}
                              className="px-2.5 py-1 rounded-md bg-[#141413] text-[#faf9f5] text-xs"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      )}

                      {emp.notes && (
                        <p className="text-sm text-[#3d3a34] mt-2 whitespace-pre-wrap leading-relaxed">
                          {emp.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : store.talentCandidates.length === 0 ? (
              <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-12 text-center">
                <p className="font-serif text-xl text-[#141413] mb-1.5">
                  No candidate profiles yet
                </p>
                <p className="text-xs text-[#6b665e]">
                  Operators applying via <code className="font-mono">/talent</code> land here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {store.talentCandidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="rounded-xl border border-[#141413]/[0.09] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#141413]/[0.08]">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-xl font-serif text-[#141413]">{cand.name}</span>
                          <span className="px-2.5 py-0.5 rounded-md bg-[#141413] text-[#faf9f5] text-xs">
                            {cand.roleTrack}
                          </span>
                        </div>
                        <div className="text-xs text-[#6b665e] mt-1">
                          {cand.email} &middot; {cand.linkedin} &middot; {cand.acvRange} &middot;{' '}
                          {cand.compExpectation}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={cand.status}
                          onChange={(e) =>
                            updateStatus('talentCandidates', cand.id, e.target.value)
                          }
                          className="px-3 py-1.5 rounded-lg text-xs border border-[#141413]/15 bg-[#faf9f5] text-[#141413]"
                        >
                          <option value="new">New</option>
                          <option value="vetted">Vetted</option>
                          <option value="introduced">Introduced</option>
                          <option value="archived">Archived</option>
                        </select>
                        <a
                          href={`mailto:${cand.email}?subject=Scott%20Leese%20Consulting%20Recruiting%20%E2%80%94%20Confidential%20Role%20Match`}
                          className="px-3.5 py-1.5 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium"
                        >
                          Contact ↗
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteItem('talentCandidates', cand.id)}
                          className="text-xs text-[#6b665e] hover:text-[#141413] px-2 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {cand.quotaRecord && (
                      <div className="mt-3.5">
                        <div className="text-[11px] font-medium text-[#6b665e] mb-1">
                          Quota &amp; Operator Track Record
                        </div>
                        <p className="text-sm text-[#3d3a34] whitespace-pre-wrap leading-relaxed">
                          {cand.quotaRecord}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: INQUIRIES & NEWSLETTER LIST (NO CMS)                  */}
        {/* ============================================================ */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'invest', label: `Milos Ventures (${investLeads.length})` },
                    { id: 'speaking', label: `Speaking (${store.speakingLeads.length})` },
                    { id: 'media', label: `Media & Sponsors (${store.mediaLeads.length})` },
                    { id: 'podcast', label: `Podcasts (${store.podcastLeads.length})` },
                    { id: 'subscribers', label: `Newsletter List (${store.subscribers.length})` },
                  ] as Array<{ id: InquiryFilter; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setInquirySubTab(item.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      inquirySubTab === item.id
                        ? 'bg-[#141413] text-[#faf9f5] border-[#141413]'
                        : 'bg-white text-[#3d3a34] border-[#141413]/14 hover:border-[#141413]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (inquirySubTab === 'invest') {
                    exportCsv(
                      'milos-ventures-leads.csv',
                      investLeads as unknown as Record<string, unknown>[]
                    );
                  } else if (inquirySubTab === 'speaking') {
                    exportCsv(
                      'slc-speaking-leads.csv',
                      store.speakingLeads as unknown as Record<string, unknown>[]
                    );
                  } else if (inquirySubTab === 'media') {
                    exportCsv(
                      'slc-media-leads.csv',
                      store.mediaLeads as unknown as Record<string, unknown>[]
                    );
                  } else if (inquirySubTab === 'podcast') {
                    exportCsv(
                      'slc-podcast-pitches.csv',
                      store.podcastLeads as unknown as Record<string, unknown>[]
                    );
                  } else {
                    exportCsv(
                      'the-leese-effect-subscribers.csv',
                      store.subscribers as unknown as Record<string, unknown>[]
                    );
                  }
                }}
                className="shrink-0 px-3.5 py-2 rounded-lg border border-[#141413]/14 hover:border-[#141413] bg-white text-xs font-medium cursor-pointer"
              >
                Export CSV ↓
              </button>
            </div>

            {inquirySubTab === 'invest' &&
              (investLeads.length === 0 ? (
                <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-10 text-center text-sm text-[#6b665e]">
                  No Milos Ventures LP or founder inquiries yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {investLeads.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl border border-[#141413]/[0.09] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                                inv.track === 'lp'
                                  ? 'bg-[#141413] text-[#faf9f5]'
                                  : 'bg-[#f0eee6] text-[#141413] border border-[#141413]/12'
                              }`}
                            >
                              {inv.track === 'lp' ? 'Accredited LP' : 'Founder Deck'}
                            </span>
                            {inv.alsoOpenToGtm && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#eef6ee] text-[#1f5132] border border-[#1f5132]/20">
                                GTM Advisory Interest
                              </span>
                            )}
                            {inv.ackEmailSent && (
                              <span className="text-[11px] text-[#6b665e]">Ack emailed</span>
                            )}
                          </div>
                          <div className="text-lg font-serif text-[#141413]">
                            {inv.track === 'founder' && inv.company
                              ? `${inv.company} — ${inv.name}`
                              : `${inv.name}${inv.checkSize ? ` (${inv.checkSize})` : ''}`}
                          </div>
                          <div className="text-xs text-[#6b665e] mt-1">
                            {inv.email}
                            {inv.track === 'lp' ? (
                              <>
                                {' '}&middot; Profile: {inv.investorType || 'Accredited'}
                                {inv.checkSize ? ` · Check: ${inv.checkSize}` : ''}
                              </>
                            ) : (
                              <>
                                {' '}&middot; Sector: {inv.sector || 'N/A'}
                                {' '}&middot; Stage: {inv.stage || 'N/A'}
                                {inv.arr ? ` · Traction: ${inv.arr}` : ''}
                              </>
                            )}
                            {' '}&middot; {new Date(inv.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={inv.status}
                            onChange={(e) =>
                              updateStatus('investLeads', inv.id, e.target.value)
                            }
                            className="px-3 py-1.5 rounded-lg text-xs border border-[#141413]/15 bg-[#faf9f5]"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="invited">Invited / On AngelList</option>
                            <option value="meeting">Call Scheduled</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setInspectLeadId(inv.id);
                              setActiveTab('traffic');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#141413]/14 bg-[#faf9f5] text-xs font-medium cursor-pointer"
                          >
                            Journey
                          </button>
                          {inv.deckUrl && (
                            <a
                              href={
                                inv.deckUrl.startsWith('http')
                                  ? inv.deckUrl
                                  : `https://${inv.deckUrl}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg border border-[#141413]/14 bg-white text-xs font-medium text-[#141413]"
                            >
                              Deck ↗
                            </a>
                          )}
                          {inv.linkedin && (
                            <a
                              href={
                                inv.linkedin.startsWith('http')
                                  ? inv.linkedin
                                  : `https://${inv.linkedin}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg border border-[#141413]/14 bg-white text-xs font-medium text-[#141413]"
                            >
                              Profile ↗
                            </a>
                          )}
                          <a
                            href={`mailto:${inv.email}?subject=${encodeURIComponent(
                              inv.track === 'lp'
                                ? 'Milos Ventures Syndicate — Scott & Taylor Leese'
                                : `Milos Ventures — ${inv.company || inv.name}`
                            )}`}
                            className="px-3.5 py-1.5 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium"
                          >
                            Reply ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => deleteItem('investLeads', inv.id)}
                            className="text-xs text-[#6b665e] hover:text-[#141413] px-2 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      {inv.notes && (
                        <p className="text-sm text-[#3d3a34] mt-3 leading-relaxed">
                          {inv.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ))}

            {inquirySubTab === 'speaking' &&
              (store.speakingLeads.length === 0 ? (
                <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-10 text-center text-sm text-[#6b665e]">
                  No speaking requests yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {store.speakingLeads.map((spk) => (
                    <div
                      key={spk.id}
                      className="rounded-xl border border-[#141413]/[0.09] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="text-lg font-serif text-[#141413]">
                            {spk.organization || 'Speaking Inquiry'} — {spk.name}
                          </div>
                          <div className="text-xs text-[#6b665e] mt-1">
                            {spk.email} &middot; Type: {spk.eventType || 'N/A'} &middot; Date:{' '}
                            {spk.eventDate || 'TBD'} &middot; Audience: {spk.audienceSize || 'N/A'}{' '}
                            &middot; Budget: {spk.budgetRange || 'N/A'}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={spk.status}
                            onChange={(e) =>
                              updateStatus('speakingLeads', spk.id, e.target.value)
                            }
                            className="px-3 py-1.5 rounded-lg text-xs border border-[#141413]/15 bg-[#faf9f5]"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="booked">Booked</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setInspectLeadId(spk.id);
                              setActiveTab('traffic');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#141413]/14 bg-[#faf9f5] text-xs font-medium cursor-pointer"
                          >
                            Journey
                          </button>
                          <a
                            href={`mailto:${spk.email}?subject=Scott%20Leese%20Speaking%20%E2%80%94%20${encodeURIComponent(
                              spk.organization
                            )}`}
                            className="px-3.5 py-1.5 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium"
                          >
                            Reply ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => deleteItem('speakingLeads', spk.id)}
                            className="text-xs text-[#6b665e] hover:text-[#141413] px-2 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      {spk.details && (
                        <p className="text-sm text-[#3d3a34] mt-3 leading-relaxed">{spk.details}</p>
                      )}
                    </div>
                  ))}
                </div>
              ))}

            {inquirySubTab === 'media' &&
              (store.mediaLeads.length === 0 ? (
                <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-10 text-center text-sm text-[#6b665e]">
                  No media sponsorship inquiries yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {store.mediaLeads.map((med) => (
                    <div
                      key={med.id}
                      className="rounded-xl border border-[#141413]/[0.09] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="text-lg font-serif text-[#141413]">
                            {med.company || 'Brand Inquiry'} — {med.name}
                          </div>
                          <div className="text-xs text-[#6b665e] mt-1">
                            {med.email} &middot; Package: {med.packageInterest || 'N/A'} &middot;
                            Budget: {med.budgetRange || 'N/A'}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={med.status}
                            onChange={(e) => updateStatus('mediaLeads', med.id, e.target.value)}
                            className="px-3 py-1.5 rounded-lg text-xs border border-[#141413]/15 bg-[#faf9f5]"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Booked / Closed</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setInspectLeadId(med.id);
                              setActiveTab('traffic');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#141413]/14 bg-[#faf9f5] text-xs font-medium cursor-pointer"
                          >
                            Journey
                          </button>
                          <a
                            href={`mailto:${med.email}?subject=Scott%20Leese%20Partnership%20%E2%80%94%20${encodeURIComponent(
                              med.company
                            )}`}
                            className="px-3.5 py-1.5 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium"
                          >
                            Reply ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => deleteItem('mediaLeads', med.id)}
                            className="text-xs text-[#6b665e] hover:text-[#141413] px-2 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      {med.message && (
                        <p className="text-sm text-[#3d3a34] mt-3 leading-relaxed">{med.message}</p>
                      )}
                    </div>
                  ))}
                </div>
              ))}

            {inquirySubTab === 'podcast' &&
              (store.podcastLeads.length === 0 ? (
                <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-10 text-center text-sm text-[#6b665e]">
                  No podcast pitches yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {store.podcastLeads.map((pod) => (
                    <div
                      key={pod.id}
                      className="rounded-xl border border-[#141413]/[0.09] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="text-lg font-serif text-[#141413]">{pod.name}</div>
                          <div className="text-xs text-[#6b665e] mt-0.5">
                            {pod.email} &middot; {new Date(pod.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={pod.status}
                            onChange={(e) =>
                              updateStatus('podcastLeads', pod.id, e.target.value)
                            }
                            className="px-3 py-1.5 rounded-lg text-xs border border-[#141413]/15 bg-[#faf9f5]"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="archived">Archived</option>
                          </select>
                          <a
                            href={`mailto:${pod.email}?subject=Re:%20Podcast%20Inquiry`}
                            className="px-3.5 py-1.5 rounded-lg bg-[#141413] text-[#faf9f5] text-xs font-medium"
                          >
                            Reply ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => deleteItem('podcastLeads', pod.id)}
                            className="text-xs text-[#6b665e] hover:text-[#141413] px-2 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#3d3a34] mt-3 leading-relaxed">{pod.story}</p>
                    </div>
                  ))}
                </div>
              ))}

            {inquirySubTab === 'subscribers' &&
              (store.subscribers.length === 0 ? (
                <div className="rounded-xl border border-[#141413]/[0.09] bg-white p-10 text-center text-sm text-[#6b665e]">
                  No new newsletter signups captured on the site yet.
                </div>
              ) : (
                <div className="rounded-xl border border-[#141413]/[0.09] bg-white divide-y divide-[#141413]/[0.07] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  {store.subscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-[#141413]">{sub.email}</span>
                        {sub.source && (
                          <span className="ml-2.5 px-2 py-0.5 rounded bg-[#f0eee6] text-[11px] text-[#3d3a34]">
                            {sub.source}
                          </span>
                        )}
                        <span className="text-xs text-[#6b665e] ml-2.5">
                          {new Date(sub.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteItem('subscribers', sub.id)}
                        className="text-xs text-[#6b665e] hover:text-[#141413] cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: TRAFFIC & VISITOR RADAR                               */}
        {/* ============================================================ */}
        {activeTab === 'traffic' && (
          <TrafficRadarTab
            initialInspectLeadId={inspectLeadId}
            onClearInspectLead={() => setInspectLeadId(null)}
            onJumpToSettings={() => setActiveTab('settings')}
          />
        )}

        {/* ============================================================ */}
        {/* TAB 5: LIVE SOCIAL REACH & VIDEO TRACKER                     */}
        {/* ============================================================ */}
        {activeTab === 'social' && <SocialTrackerTab />}

        {/* ============================================================ */}
        {/* TAB 6: FUNNEL SETTINGS & SYSTEM HEALTH                       */}
        {/* ============================================================ */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            {/* Core System Status Strip (required items only — no false amber warnings on optional tools) */}
            {systemHealth && (
              <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    {
                      label: 'Analytics & Storage',
                      ok: systemHealth.sqliteActive,
                      detail: systemHealth.sqliteActive ? 'Active on /data volume' : 'Unavailable',
                    },
                    {
                      label: 'Lead Email Alerts',
                      ok: systemHealth.resendConfigured,
                      detail: systemHealth.resendConfigured
                        ? systemHealth.alertRecipients.join(', ')
                        : 'Set RESEND_API_KEY in Railway',
                    },
                    {
                      label: 'Booking & Webhook',
                      ok:
                        systemHealth.bookingUrlConfigured &&
                        systemHealth.bookingWebhookSecretConfigured,
                      detail:
                        systemHealth.bookingUrlConfigured &&
                        systemHealth.bookingWebhookSecretConfigured
                          ? 'Cal.com embed & webhook live'
                          : 'Configure booking link & secret',
                    },
                    {
                      label: 'Meta Pixel & CAPI',
                      ok: !systemHealth.metaTestEventCodeSet && !metaApiStatus?.apiError,
                      detail: systemHealth.metaTestEventCodeSet
                        ? 'Test Event Mode ON'
                        : metaApiStatus?.apiError
                          ? 'CAPI active (ads_read needed)'
                          : 'Live attribution & spend sync',
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg bg-[#faf9f5] border border-[#141413]/[0.08] p-3.5"
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-[#141413] mb-1">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.ok ? 'bg-emerald-600' : 'bg-amber-500'
                          }`}
                        />
                        <span>{item.label}</span>
                      </div>
                      <div className="text-[11px] text-[#6b665e] break-words">{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Core Funnel Settings Form + Collapsible Optional Add-Ons */}
            <div className="rounded-xl bg-white border border-[#141413]/[0.09] p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#141413]/[0.08]">
                <div>
                  <h2 className="text-xl font-serif text-[#141413]">Core Funnel Settings</h2>
                  <p className="text-xs text-[#6b665e] mt-0.5">
                    Updates take effect immediately with zero redeploy.
                  </p>
                </div>
                {settingsSavedMsg && (
                  <span className="text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
                    {settingsSavedMsg}
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveFunnelSettings} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                      Booking Calendar URL (Cal.com / Calendly)
                    </label>
                    <input
                      type="url"
                      value={bookingUrlInput}
                      onChange={(e) => setBookingUrlInput(e.target.value)}
                      placeholder="https://cal.com/scottleese/20min"
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                      Manual Ad Spend Override ($ USD · 0 = live Meta spend)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={adSpendInput}
                      onChange={(e) => setAdSpendInput(e.target.value)}
                      placeholder="0"
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                      Briefing Video URL (<code className="font-mono">/audit</code>)
                    </label>
                    <input
                      type="url"
                      value={vslUrlInput}
                      onChange={(e) => setVslUrlInput(e.target.value)}
                      placeholder="https://www.loom.com/share/..."
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                      Pre-Call Video URL (<code className="font-mono">/audit/confirmed</code>)
                    </label>
                    <input
                      type="url"
                      value={confirmedVideoInput}
                      onChange={(e) => setConfirmedVideoInput(e.target.value)}
                      placeholder="https://www.loom.com/share/..."
                      className="w-full bg-[#faf9f5] border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                </div>

                {/* Collapsible Optional Add-Ons & Webhook Reference */}
                <div className="rounded-xl border border-[#141413]/[0.09] bg-[#faf9f5] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedSettings((v) => !v)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs font-medium text-[#141413] cursor-pointer hover:bg-[#f0eee6]/60 transition-colors"
                  >
                    <span>Optional Integrations &amp; Webhook Reference</span>
                    <span className="text-[#6b665e]">
                      {showAdvancedSettings ? 'Hide ▴' : 'Show ▾'}
                    </span>
                  </button>

                  {showAdvancedSettings && (
                    <div className="px-4 pb-4 pt-3 border-t border-[#141413]/[0.08] space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                            Slack / Discord Alert Webhook (Optional)
                          </label>
                          <input
                            type="url"
                            value={webhookUrlInput}
                            onChange={(e) => setWebhookUrlInput(e.target.value)}
                            placeholder="https://hooks.slack.com/services/..."
                            className="w-full bg-white border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                            IPinfo Token (Optional — 50K free/mo geo upgrade)
                          </label>
                          <input
                            type="password"
                            value={ipinfoTokenInput}
                            onChange={(e) => setIpinfoTokenInput(e.target.value)}
                            placeholder="Paste IPinfo token"
                            className="w-full bg-white border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                            Microsoft Clarity Project ID (Optional)
                          </label>
                          <input
                            type="text"
                            value={clarityIdInput}
                            onChange={(e) => setClarityIdInput(e.target.value)}
                            placeholder="e.g. q8abc123xy"
                            className="w-full bg-white border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                            Warmly Client ID (Optional)
                          </label>
                          <input
                            type="text"
                            value={warmlyClientIdInput}
                            onChange={(e) => setWarmlyClientIdInput(e.target.value)}
                            placeholder="e.g. 9f3c1a2b-..."
                            className="w-full bg-white border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#3d3a34] mb-1.5">
                            RB2B Account Key (Optional)
                          </label>
                          <input
                            type="text"
                            value={rb2bKeyInput}
                            onChange={(e) => setRb2bKeyInput(e.target.value)}
                            placeholder="e.g. X1Y2Z3A4B5"
                            className="w-full bg-white border border-[#141413]/14 rounded-lg px-3.5 py-2.5 text-xs text-[#141413] focus:outline-none focus:border-[#141413]"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#141413]/[0.08] space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-medium text-[#141413]">
                            Cal.com Automation Endpoints
                          </div>
                          {systemHealth?.bookingUrlConfigured &&
                            systemHealth?.bookingWebhookSecretConfigured && (
                              <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-medium">
                                Active
                              </span>
                            )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {[
                            {
                              key: 'webhook_url',
                              label: 'Calendar Webhook URL (POST)',
                              value: 'https://www.scottleese.com/api/webhooks/booking',
                            },
                            {
                              key: 'redirect_url',
                              label: 'Post-Booking Redirect URL',
                              value: 'https://www.scottleese.com/audit/confirmed',
                            },
                          ].map((ep) => (
                            <div
                              key={ep.key}
                              className="rounded-lg bg-white border border-[#141413]/[0.09] p-3 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="text-[11px] text-[#6b665e] mb-0.5">{ep.label}</div>
                                <code className="text-[11px] font-mono text-[#141413] break-all">
                                  {ep.value}
                                </code>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyText(ep.key, ep.value)}
                                className="shrink-0 px-2.5 py-1 rounded-md border border-[#141413]/15 hover:border-[#141413] text-xs font-medium text-[#141413] cursor-pointer"
                              >
                                {copiedKey === ep.key ? 'Copied ✓' : 'Copy'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-[#2c2b28] text-[#faf9f5] text-xs font-medium cursor-pointer transition-colors"
                  >
                    {savingSettings ? 'Saving...' : 'Save Settings'}
                  </button>
                  <button
                    type="button"
                    disabled={testingAlert}
                    onClick={handleTestAlert}
                    className="px-4 py-2.5 rounded-lg border border-[#141413]/15 hover:border-[#141413] bg-white text-xs font-medium text-[#141413] cursor-pointer transition-colors"
                  >
                    {testingAlert ? 'Sending Test...' : 'Send Test Alert'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
