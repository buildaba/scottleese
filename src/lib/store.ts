import fs from 'fs';
import path from 'path';
import type { SocialTrackerState } from '@/lib/socialFormat';

export interface LeadDossier {
  domain: string | null;
  fetchedAt: string;
  siteTitle: string | null;
  siteDescription: string | null;
  detectedStack: string[];
  hasCareersSignal: boolean;
  recommendedCaseStudy: {
    slug: string;
    company: string;
    headline: string;
    reason: string;
  };
  hypotheses: string[];
  discoveryQuestions: string[];
  linkedinCompanySearchUrl: string;
  linkedinLeadersSearchUrl: string;
}

export interface AdvisoryLead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  role: string;
  arr: string;
  interests: string[];
  message: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  referrerHost?: string;
  selfReportedSource?: string;
  fbp?: string;
  fbc?: string;
  sessionId?: string;
  clientIp?: string;
  userAgent?: string;
  city?: string;
  region?: string;
  countryCode?: string;
  capiEventsSent?: string[];
  closedValue?: number;
  first30DayCash?: number;
  bookedSlot?: string;
  bookedReminderEmailId?: string;
  bookedReminderEmailIds?: string[];
  scheduledEmailIds?: string[];
  cancelledEmailIds?: string[];
  recoveryTouchesSent?: string[];
  dossier?: LeadDossier;
  preCallNote?: string;
  preCallNoteAt?: string;
  status:
    | 'new'
    | 'contacted'
    | 'in_pipeline'
    | 'booked_call'
    | 'showed'
    | 'no_show'
    | 'cancelled'
    | 'disqualified'
    | 'closed_won'
    | 'archived';
  createdAt: string;
}

export interface TalentEmployerLead {
  id: string;
  company: string;
  website: string;
  name: string;
  email: string;
  linkedin: string;
  arrStage: string;
  rolesNeeded: string[];
  notes: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrerHost?: string;
  capiEventsSent?: string[];
  speedToLeadSent?: boolean;
  status: 'new' | 'matching' | 'introduced' | 'archived';
  createdAt: string;
}

export interface TalentCandidateLead {
  id: string;
  name: string;
  email: string;
  linkedin: string;
  roleTrack: string;
  acvRange: string;
  quotaRecord: string;
  compExpectation: string;
  status: 'new' | 'vetted' | 'introduced' | 'archived';
  createdAt: string;
}

export interface SpeakingLead {
  id: string;
  name: string;
  email: string;
  organization: string;
  eventType: string;
  audienceSize: string;
  eventDate: string;
  budgetRange: string;
  details: string;
  status: 'new' | 'contacted' | 'booked' | 'archived';
  createdAt: string;
}

export interface MediaLead {
  id: string;
  name: string;
  email: string;
  company: string;
  packageInterest: string;
  budgetRange: string;
  message: string;
  status: 'new' | 'contacted' | 'closed' | 'archived';
  createdAt: string;
}

export interface PodcastLead {
  id: string;
  name: string;
  email: string;
  story: string;
  status: 'new' | 'reviewed' | 'booked' | 'archived';
  createdAt: string;
}

export interface InvestLead {
  id: string;
  track: 'lp' | 'founder';
  name: string;
  email: string;
  linkedin?: string;
  investorType?: string;
  checkSize?: string;
  accreditedConfirmed?: boolean;
  company?: string;
  sector?: string;
  stage?: string;
  arr?: string;
  deckUrl?: string;
  alsoOpenToGtm?: boolean;
  notes?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrerHost?: string;
  sessionId?: string;
  ackEmailSent?: boolean;
  status: 'new' | 'reviewed' | 'invited' | 'meeting' | 'archived';
  createdAt: string;
}

export interface SubscriberEntry {
  id: string;
  email: string;
  source: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrerHost?: string;
  scheduledEmailIds?: string[];
  createdAt: string;
}

export interface CustomArticle {
  slug: string;
  title: string;
  category: string;
  date: string;
  updatedDate?: string;
  readTime: string;
  wordCount: number;
  excerpt: string;
  contentHtml: string;
  createdAt: string;
}

export interface KabonkProperty {
  id: string;
  name: string;
  city: string;
  state: 'TX' | 'IL' | 'CA';
  propertyType: string;
  bedsBaths: string;
  status: 'occupied' | 'available' | 'coming_soon';
  monthlyRent: string;
  notes: string;
  createdAt: string;
}

export interface KabonkInquiry {
  id: string;
  inquiryType: 'leasing' | 'resident_maintenance' | 'acquisition';
  name: string;
  email: string;
  phone: string;
  state: 'TX' | 'IL' | 'CA' | 'Multiple';
  details: string;
  status: 'new' | 'in_progress' | 'resolved' | 'archived';
  createdAt: string;
}

export interface AuditLead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  role: string;
  arr: string;
  teamSize: string;
  primaryBottleneck?: string;
  bottleneck: string;
  crmMaturity: string;
  sourceFunnel?: string;
  diagnosticScore?: number;
  diagnosticPillars?: {
    playbooks: number;
    revops: number;
    hiring: number;
  };
  diagnosticFixes?: string[];
  recommendedTier: string;
  qualifiedForCapi: boolean;
  capiValue: number;
  eventId?: string;
  fbp?: string;
  fbc?: string;
  sessionId?: string;
  clientIp?: string;
  userAgent?: string;
  city?: string;
  region?: string;
  countryCode?: string;
  utmSource: string;
  utmMedium?: string;
  utmCampaign: string;
  utmContent?: string;
  referrerHost?: string;
  selfReportedSource?: string;
  firstTouchSource?: string;
  firstTouchCampaign?: string;
  firstLandingPath?: string;
  capiEventsSent?: string[];
  closedValue?: number;
  first30DayCash?: number;
  bookedSlot?: string;
  bookingProvider?: string;
  providerBookingId?: string;
  speedToLeadEmailSent?: boolean;
  scheduledEmailIds?: string[];
  cancelledEmailIds?: string[];
  recoveryTouchesSent?: string[];
  bookedReminderEmailId?: string;
  bookedReminderEmailIds?: string[];
  dossier?: LeadDossier;
  preCallNote?: string;
  preCallNoteAt?: string;
  status:
    | 'new'
    | 'contacted'
    | 'booked_call'
    | 'showed'
    | 'no_show'
    | 'cancelled'
    | 'disqualified'
    | 'closed_won'
    | 'archived';
  createdAt: string;
}

export interface FunnelSettings {
  vslEmbedUrl: string;
  confirmedVideoUrl?: string;
  bookingEmbedUrl: string;
  leadWebhookUrl: string;
  clarityProjectId?: string;
  ipinfoToken?: string;
  rb2bKey?: string;
  warmlyClientId?: string;
  excludedIpHashes?: string[];
  monthlyAdSpend?: number;
}

export interface OutboundProspect {
  id: string;
  name: string;
  company?: string;
  email?: string;
  notes?: string;
  createdAt: string;
}

export interface PlatformStore {
  advisoryLeads: AdvisoryLead[];
  talentEmployers: TalentEmployerLead[];
  talentCandidates: TalentCandidateLead[];
  speakingLeads: SpeakingLead[];
  mediaLeads: MediaLead[];
  podcastLeads: PodcastLead[];
  investLeads: InvestLead[];
  subscribers: SubscriberEntry[];
  customArticles: CustomArticle[];
  kabonkProperties: KabonkProperty[];
  kabonkInquiries: KabonkInquiry[];
  auditLeads: AuditLead[];
  outboundProspects?: OutboundProspect[];
  funnelSettings?: FunnelSettings;
  socialTracker?: SocialTrackerState;
  processedWebhookIds?: string[];
}

const DEFAULT_STORE: PlatformStore = {
  advisoryLeads: [],
  talentEmployers: [],
  talentCandidates: [],
  speakingLeads: [],
  mediaLeads: [],
  podcastLeads: [],
  investLeads: [],
  subscribers: [],
  customArticles: [],
  kabonkProperties: [],
  kabonkInquiries: [],
  auditLeads: [],
};

function getStorePath(): string {
  // Use Railway persistent volume at /data if mounted and writable, else local ./data directory
  try {
    if (fs.existsSync('/data')) {
      fs.accessSync('/data', fs.constants.W_OK);
      return '/data/slc-store.json';
    }
  } catch {
    // fallback to project data dir
  }
  const localDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }
  return path.join(localDir, 'slc-store.json');
}

export function readStore(): PlatformStore {
  try {
    const filePath = getStorePath();
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(DEFAULT_STORE, null, 2), 'utf-8');
      return { ...DEFAULT_STORE };
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      advisoryLeads: parsed.advisoryLeads || [],
      talentEmployers: parsed.talentEmployers || [],
      talentCandidates: parsed.talentCandidates || [],
      speakingLeads: parsed.speakingLeads || [],
      mediaLeads: parsed.mediaLeads || [],
      podcastLeads: parsed.podcastLeads || [],
      investLeads: parsed.investLeads || [],
      subscribers: parsed.subscribers || [],
      customArticles: parsed.customArticles || [],
      kabonkProperties: parsed.kabonkProperties || [],
      kabonkInquiries: parsed.kabonkInquiries || [],
      auditLeads: parsed.auditLeads || [],
      outboundProspects: parsed.outboundProspects || [],
      funnelSettings: {
        vslEmbedUrl: parsed.funnelSettings?.vslEmbedUrl || '',
        confirmedVideoUrl: parsed.funnelSettings?.confirmedVideoUrl || '',
        bookingEmbedUrl: parsed.funnelSettings?.bookingEmbedUrl || '',
        leadWebhookUrl: parsed.funnelSettings?.leadWebhookUrl || '',
        clarityProjectId: parsed.funnelSettings?.clarityProjectId || '',
        ipinfoToken: parsed.funnelSettings?.ipinfoToken || '',
        rb2bKey: parsed.funnelSettings?.rb2bKey || '',
        warmlyClientId: parsed.funnelSettings?.warmlyClientId || '',
        excludedIpHashes: Array.isArray(parsed.funnelSettings?.excludedIpHashes)
          ? parsed.funnelSettings.excludedIpHashes.filter((x: unknown): x is string => typeof x === 'string')
          : [],
        monthlyAdSpend: Number(parsed.funnelSettings?.monthlyAdSpend || 0),
      },
      socialTracker: parsed.socialTracker,
      processedWebhookIds: parsed.processedWebhookIds || [],
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

let cachedFunnelSettings: { value: FunnelSettings; expiresAt: number } | null = null;
const FUNNEL_CACHE_TTL_MS = 30_000;

export function getCachedFunnelSettings(): FunnelSettings {
  const now = Date.now();
  if (cachedFunnelSettings && cachedFunnelSettings.expiresAt > now) {
    return cachedFunnelSettings.value;
  }
  const store = readStore();
  const value: FunnelSettings = {
    vslEmbedUrl: store.funnelSettings?.vslEmbedUrl || '',
    confirmedVideoUrl: store.funnelSettings?.confirmedVideoUrl || '',
    bookingEmbedUrl: store.funnelSettings?.bookingEmbedUrl || '',
    leadWebhookUrl: store.funnelSettings?.leadWebhookUrl || '',
    clarityProjectId: store.funnelSettings?.clarityProjectId || '',
    ipinfoToken: store.funnelSettings?.ipinfoToken || '',
    rb2bKey: store.funnelSettings?.rb2bKey || '',
    warmlyClientId: store.funnelSettings?.warmlyClientId || '',
    excludedIpHashes: store.funnelSettings?.excludedIpHashes || [],
    monthlyAdSpend: Number(store.funnelSettings?.monthlyAdSpend || 0),
  };
  cachedFunnelSettings = { value, expiresAt: now + FUNNEL_CACHE_TTL_MS };
  return value;
}

export function writeStore(store: PlatformStore): void {
  const filePath = getStorePath();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
  cachedFunnelSettings = null;
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
