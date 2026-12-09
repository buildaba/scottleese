import fs from 'node:fs';
import path from 'node:path';
import {
  resolveLeadProfileById,
  type IpIntelligence,
  type ResolvedLeadProfile,
} from './ipIntelligence';

interface SqliteStatement {
  run: (...params: unknown[]) => unknown;
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Record<string, unknown>[];
}

interface SqliteDb {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

export interface PageviewInsert {
  visitorHash: string;
  ipHash?: string | null;
  sessionId: string;
  path: string;
  referrerHost: string | null;
  referrerMedium: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  clickIdType: 'fbclid' | 'gclid' | null;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  countryCode: string | null;
  region: string | null;
  city: string | null;
  orgName: string | null;
  orgDomain: string | null;
  asn: string | null;
  isBusinessNetwork: boolean;
  isHighIntentPage: boolean;
  leadRefId: string | null;
  leadMatchSource: 'signed_token' | 'form_session' | null;
}

export interface EngagementInsert {
  visitorHash: string;
  ipHash?: string | null;
  sessionId: string;
  path: string;
  pageVariant: string | null;
  eventKind: 'summary' | 'interaction' | 'funnel_step';
  eventName: string | null;
  targetId: string | null;
  sectionId: string | null;
  dwellSec: number | null;
  maxScrollPct: number | null;
  sectionDwell?: Record<string, number>;
  meta?: Record<string, string | number | boolean | null>;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  utmSource: string | null;
  utmCampaign: string | null;
  clickIdType: 'fbclid' | 'gclid' | null;
  leadRefId: string | null;
}

export interface DailyTrafficPoint {
  day: string;
  pageviews: number;
  uniqueVisitors: number;
}

export interface TopPageRow {
  path: string;
  pageviews: number;
  uniqueVisitors: number;
  isHighIntent: boolean;
}

export interface TopSourceRow {
  source: string;
  medium: string;
  pageviews: number;
  uniqueVisitors: number;
}

export interface TopRegionRow {
  region: string;
  countryCode: string;
  pageviews: number;
  uniqueVisitors: number;
}

export interface CompanyRadarRow {
  orgName: string;
  orgDomain: string | null;
  city: string | null;
  region: string | null;
  countryCode: string | null;
  pageviews: number;
  uniqueVisitors: number;
  highIntentViews: number;
  pagesVisited: string[];
  lastSeen: string;
}

export interface ReturningLeadRow {
  leadId: string;
  name: string;
  company: string | null;
  email: string | null;
  arr: string | null;
  kind: ResolvedLeadProfile['kind'];
  status: string;
  funnel: string | null;
  matchSource: string | null;
  pageviews: number;
  highIntentViews: number;
  pagesVisited: string[];
  lastSeen: string;
}

export interface LiveVisitRow {
  id: number;
  sessionId: string;
  path: string;
  source: string;
  medium: string;
  deviceType: string;
  location: string | null;
  orgName: string | null;
  isBusinessNetwork: boolean;
  isHighIntentPage: boolean;
  leadId: string | null;
  leadName: string | null;
  leadCompany: string | null;
  createdAt: string;
}

export interface TrafficIntelligenceSummary {
  windowDays: number;
  liveActiveVisitors: number;
  totalPageviews: number;
  uniqueVisitors: number;
  highIntentViews: number;
  identifiedCompaniesCount: number;
  returningLeadsCount: number;
  mobilePct: number;
  filteredBotHits: number;
  dailySeries: DailyTrafficPoint[];
  topPages: TopPageRow[];
  topSources: TopSourceRow[];
  topRegions: TopRegionRow[];
  companyRadar: CompanyRadarRow[];
  returningLeads: ReturningLeadRow[];
  liveFeed: LiveVisitRow[];
}

export interface SectionDwellRow {
  sectionId: string;
  viewers: number;
  viewerPct: number;
  avgSec: number;
}

export interface PageInteractionRow {
  eventName: string;
  targetId: string;
  clicks: number;
  sessions: number;
}

export interface PageEngagementRow {
  path: string;
  sessions: number;
  uniqueVisitors: number;
  mobilePct: number;
  medianDwellSec: number;
  avgDwellSec: number;
  medianScrollPct: number;
  scroll50Pct: number;
  scroll75Pct: number;
  engagedSessionsPct: number;
  sections: SectionDwellRow[];
  interactions: PageInteractionRow[];
}

export interface FunnelStepCount {
  key: string;
  label: string;
  sessions: number;
}

export interface NearMissSessionRow {
  sessionId: string;
  funnel: '/diagnostic' | '/audit';
  furthestStep: string;
  furthestLabel: string;
  arr: string | null;
  role: string | null;
  bottleneck: string | null;
  score: number | null;
  source: string;
  deviceType: string;
  orgName: string | null;
  location: string | null;
  lastSeen: string;
}

export interface PageEngagementDiagnostics {
  windowDays: number;
  pages: PageEngagementRow[];
  diagnosticFunnel: FunnelStepCount[];
  auditFunnel: FunnelStepCount[];
  nearMisses: NearMissSessionRow[];
}

export interface LeadTimelineEvent {
  type: 'pageview' | 'interaction' | 'funnel_step' | 'engagement_summary';
  path: string;
  label: string;
  detail: string | null;
  deviceType: string | null;
  source: string | null;
  location: string | null;
  orgName: string | null;
  createdAt: string;
}

const DIAGNOSTIC_STEPS: Array<{ key: string; label: string }> = [
  { key: 'landed', label: 'Landed on /diagnostic' },
  { key: 'q1_arr', label: 'Q1: ARR Selected' },
  { key: 'q2_role', label: 'Q2: Role Selected' },
  { key: 'q3_playbook', label: 'Q3: Playbook Pillar' },
  { key: 'q4_revops', label: 'Q4: CRM & RevOps Pillar' },
  { key: 'q5_hiring', label: 'Q5: Hiring Pillar' },
  { key: 'q6_bottleneck', label: 'Q6: Priority Bottleneck' },
  { key: 'gate_reached', label: 'Reached Email Gate' },
  { key: 'submitted', label: 'Unlocked Scorecard (Lead)' },
];

const AUDIT_STEPS: Array<{ key: string; label: string }> = [
  { key: 'landed', label: 'Landed on /audit' },
  { key: 'step1_started', label: 'Started Role / ARR' },
  { key: 'step2_reached', label: 'Reached Contact Step' },
  { key: 'submitted', label: 'Submitted Briefing Form' },
];

const DIAGNOSTIC_STEP_RANK: Record<string, number> = Object.fromEntries(
  DIAGNOSTIC_STEPS.map((s, idx) => [s.key, idx])
);
const AUDIT_STEP_RANK: Record<string, number> = Object.fromEntries(
  AUDIT_STEPS.map((s, idx) => [s.key, idx])
);

let dbInstance: SqliteDb | null = null;
let dbInitAttempted = false;
let dbFilePath = '';

function resolveAnalyticsDbPath(): string {
  try {
    if (fs.existsSync('/data')) {
      fs.accessSync('/data', fs.constants.W_OK);
      return '/data/slc-analytics.db';
    }
  } catch {
    // Fallback to local ./data directory
  }
  const localDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }
  return path.join(localDir, 'slc-analytics.db');
}

function loadNodeSqlite(): { DatabaseSync?: new (file: string) => SqliteDb } | null {
  // Use Node 22.3+ process.getBuiltinModule so Next.js 16 Turbopack never tries
  // to statically externalize `node:sqlite` as a CommonJS URL reference.
  const proc = process as unknown as {
    getBuiltinModule?: (id: string) => unknown;
  };
  if (typeof proc.getBuiltinModule === 'function') {
    const mod = proc.getBuiltinModule('node:sqlite');
    if (mod && typeof mod === 'object') {
      return mod as { DatabaseSync?: new (file: string) => SqliteDb };
    }
  }
  return null;
}

function getDb(): SqliteDb | null {
  if (dbInstance) return dbInstance;
  if (dbInitAttempted) return null;
  dbInitAttempted = true;

  try {
    const sqlite = loadNodeSqlite();
    if (!sqlite?.DatabaseSync) {
      console.error('[analyticsDb] SQLite initialization skipped: node:sqlite builtin unavailable');
      return null;
    }

    dbFilePath = resolveAnalyticsDbPath();
    const db = new sqlite.DatabaseSync(dbFilePath);
    db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA busy_timeout = 5000;

      CREATE TABLE IF NOT EXISTS site_pageviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        visitor_hash TEXT NOT NULL,
        session_id TEXT NOT NULL,
        path TEXT NOT NULL,
        referrer_host TEXT,
        referrer_medium TEXT,
        utm_source TEXT,
        utm_medium TEXT,
        utm_campaign TEXT,
        utm_content TEXT,
        utm_term TEXT,
        click_id_type TEXT,
        device_type TEXT NOT NULL DEFAULT 'desktop',
        country_code TEXT,
        region TEXT,
        city TEXT,
        org_name TEXT,
        org_domain TEXT,
        asn TEXT,
        is_business_network INTEGER NOT NULL DEFAULT 0,
        is_high_intent_page INTEGER NOT NULL DEFAULT 0,
        lead_ref_id TEXT,
        lead_match_source TEXT,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_pv_created ON site_pageviews (created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_pv_path_created ON site_pageviews (path, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_pv_session ON site_pageviews (session_id);
      CREATE INDEX IF NOT EXISTS idx_pv_lead ON site_pageviews (lead_ref_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_pv_biz ON site_pageviews (is_business_network, created_at DESC);

      CREATE TABLE IF NOT EXISTS site_page_engagement (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        visitor_hash TEXT NOT NULL,
        session_id TEXT NOT NULL,
        path TEXT NOT NULL,
        page_variant TEXT,
        event_kind TEXT NOT NULL,
        event_name TEXT,
        target_id TEXT,
        section_id TEXT,
        dwell_sec INTEGER,
        max_scroll_pct INTEGER,
        section_dwell_json TEXT,
        meta_json TEXT,
        device_type TEXT NOT NULL DEFAULT 'desktop',
        utm_source TEXT,
        utm_campaign TEXT,
        click_id_type TEXT,
        lead_ref_id TEXT,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_eng_created ON site_page_engagement (created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_eng_path ON site_page_engagement (path, event_kind, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_eng_session ON site_page_engagement (session_id);
      CREATE INDEX IF NOT EXISTS idx_eng_lead ON site_page_engagement (lead_ref_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS ip_org_cache (
        ip_hash TEXT PRIMARY KEY,
        org_name TEXT,
        org_domain TEXT,
        asn TEXT,
        country_code TEXT,
        region TEXT,
        city TEXT,
        is_business_network INTEGER NOT NULL DEFAULT 0,
        provider TEXT NOT NULL DEFAULT 'ipinfo',
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS filtered_bot_log (
        day TEXT NOT NULL,
        path TEXT NOT NULL,
        reason TEXT NOT NULL,
        hits INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (day, path, reason)
      );

      CREATE TABLE IF NOT EXISTS capi_event_log (
        event_id TEXT PRIMARY KEY,
        event_name TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        status TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 1,
        last_error TEXT,
        next_retry_at TEXT,
        created_at TEXT NOT NULL,
        sent_at TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_capi_status_retry ON capi_event_log (status, next_retry_at);
    `);

    for (const migrationSql of [
      `ALTER TABLE site_pageviews ADD COLUMN ip_hash TEXT`,
      `ALTER TABLE site_page_engagement ADD COLUMN ip_hash TEXT`,
      `CREATE INDEX IF NOT EXISTS idx_pv_ip_hash ON site_pageviews (ip_hash)`,
      `CREATE INDEX IF NOT EXISTS idx_eng_ip_hash ON site_page_engagement (ip_hash)`,
    ]) {
      try {
        db.exec(migrationSql);
      } catch {
        // Column or index already exists
      }
    }

    dbInstance = db;
    return db;
  } catch (err) {
    console.warn('[analyticsDb] SQLite initialization skipped:', err instanceof Error ? err.message : err);
    return null;
  }
}

export function isSqliteAnalyticsActive(): { active: boolean; dbPath: string } {
  const db = getDb();
  return { active: Boolean(db), dbPath: dbFilePath };
}

export function getCachedIpOrg(ipHash: string): IpIntelligence | null {
  const db = getDb();
  if (!db) return null;
  try {
    const row = db
      .prepare(
        `SELECT org_name, org_domain, asn, country_code, region, city, is_business_network, expires_at
         FROM ip_org_cache WHERE ip_hash = ?`
      )
      .get(ipHash);
    if (!row || typeof row.expires_at !== 'string') return null;
    if (new Date(row.expires_at).getTime() <= Date.now()) return null;
    return {
      orgName: (row.org_name as string | null) ?? null,
      orgDomain: (row.org_domain as string | null) ?? null,
      asn: (row.asn as string | null) ?? null,
      countryCode: (row.country_code as string | null) ?? null,
      region: (row.region as string | null) ?? null,
      city: (row.city as string | null) ?? null,
      isBusinessNetwork: Boolean(row.is_business_network),
    };
  } catch {
    return null;
  }
}

export function setCachedIpOrg(
  ipHash: string,
  intel: IpIntelligence,
  expiresAtIso: string
): void {
  const db = getDb();
  if (!db) return;
  try {
    db.prepare(
      `INSERT INTO ip_org_cache
        (ip_hash, org_name, org_domain, asn, country_code, region, city, is_business_network, provider, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ipinfo', ?, ?)
       ON CONFLICT(ip_hash) DO UPDATE SET
         org_name = excluded.org_name,
         org_domain = excluded.org_domain,
         asn = excluded.asn,
         country_code = excluded.country_code,
         region = excluded.region,
         city = excluded.city,
         is_business_network = excluded.is_business_network,
         expires_at = excluded.expires_at`
    ).run(
      ipHash,
      intel.orgName,
      intel.orgDomain,
      intel.asn,
      intel.countryCode,
      intel.region,
      intel.city,
      intel.isBusinessNetwork ? 1 : 0,
      expiresAtIso,
      new Date().toISOString()
    );
  } catch {
    // Non-fatal cache write
  }
}

export function recordFilteredBot(pathname: string, reason: string): void {
  const db = getDb();
  if (!db) return;
  try {
    const day = new Date().toISOString().slice(0, 10);
    db.prepare(
      `INSERT INTO filtered_bot_log (day, path, reason, hits)
       VALUES (?, ?, ?, 1)
       ON CONFLICT(day, path, reason) DO UPDATE SET hits = hits + 1`
    ).run(day, pathname.slice(0, 120), reason.slice(0, 48));
  } catch {
    // Non-fatal
  }
}

export function recordPageview(input: PageviewInsert): boolean {
  const db = getDb();
  if (!db) return false;
  try {
    db.prepare(
      `INSERT INTO site_pageviews (
        visitor_hash, ip_hash, session_id, path, referrer_host, referrer_medium,
        utm_source, utm_medium, utm_campaign, utm_content, utm_term,
        click_id_type, device_type, country_code, region, city,
        org_name, org_domain, asn, is_business_network, is_high_intent_page,
        lead_ref_id, lead_match_source, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      input.visitorHash,
      input.ipHash ?? null,
      input.sessionId,
      input.path,
      input.referrerHost,
      input.referrerMedium,
      input.utmSource,
      input.utmMedium,
      input.utmCampaign,
      input.utmContent,
      input.utmTerm,
      input.clickIdType,
      input.deviceType,
      input.countryCode,
      input.region,
      input.city,
      input.orgName,
      input.orgDomain,
      input.asn,
      input.isBusinessNetwork ? 1 : 0,
      input.isHighIntentPage ? 1 : 0,
      input.leadRefId,
      input.leadMatchSource,
      new Date().toISOString()
    );
    return true;
  } catch {
    return false;
  }
}

export function recordEngagement(input: EngagementInsert): boolean {
  const db = getDb();
  if (!db) return false;
  try {
    db.prepare(
      `INSERT INTO site_page_engagement (
        visitor_hash, ip_hash, session_id, path, page_variant, event_kind, event_name,
        target_id, section_id, dwell_sec, max_scroll_pct, section_dwell_json,
        meta_json, device_type, utm_source, utm_campaign, click_id_type,
        lead_ref_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      input.visitorHash,
      input.ipHash ?? null,
      input.sessionId,
      input.path,
      input.pageVariant,
      input.eventKind,
      input.eventName,
      input.targetId,
      input.sectionId,
      input.dwellSec,
      input.maxScrollPct,
      input.sectionDwell ? JSON.stringify(input.sectionDwell) : null,
      input.meta ? JSON.stringify(input.meta) : null,
      input.deviceType,
      input.utmSource,
      input.utmCampaign,
      input.clickIdType,
      input.leadRefId,
      new Date().toISOString()
    );
    return true;
  } catch {
    return false;
  }
}

export function purgeInternalVisitorData(opts: {
  ipHash?: string | null;
  visitorHashes?: string[];
  sessionId?: string | null;
}): { deletedPageviews: number; deletedEngagement: number } {
  const db = getDb();
  if (!db) return { deletedPageviews: 0, deletedEngagement: 0 };

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (opts.ipHash && opts.ipHash.trim()) {
    conditions.push('ip_hash = ?');
    params.push(opts.ipHash.trim());
  }
  if (opts.sessionId && opts.sessionId.trim().length >= 8) {
    conditions.push('session_id = ?');
    params.push(opts.sessionId.trim().slice(0, 80));
  }
  const cleanHashes = Array.from(
    new Set((opts.visitorHashes || []).filter((h) => typeof h === 'string' && h.length >= 16))
  ).slice(0, 200);
  if (cleanHashes.length > 0) {
    conditions.push(`visitor_hash IN (${cleanHashes.map(() => '?').join(', ')})`);
    params.push(...cleanHashes);
  }

  if (conditions.length === 0) {
    return { deletedPageviews: 0, deletedEngagement: 0 };
  }

  const whereClause = conditions.join(' OR ');
  try {
    const pvRes = db
      .prepare(`DELETE FROM site_pageviews WHERE ${whereClause}`)
      .run(...params) as { changes?: number | bigint } | undefined;
    const engRes = db
      .prepare(`DELETE FROM site_page_engagement WHERE ${whereClause}`)
      .run(...params) as { changes?: number | bigint } | undefined;
    return {
      deletedPageviews: Number(pvRes?.changes || 0),
      deletedEngagement: Number(engRes?.changes || 0),
    };
  } catch {
    return { deletedPageviews: 0, deletedEngagement: 0 };
  }
}

/**
 * Retroactively binds all anonymous pageviews & engagement rows from `sessionId`
 * to a newly created lead/subscriber ID so the Admin Lead Timeline shows every page
 * the visitor read BEFORE filling out the form.
 */
export function purgePreLaunchMetaRows(): {
  deletedPageviews: number;
  deletedEngagement: number;
} {
  const db = getDb();
  if (!db) return { deletedPageviews: 0, deletedEngagement: 0 };
  try {
    const pvRes = db
      .prepare(
        `DELETE FROM site_pageviews
         WHERE LOWER(TRIM(COALESCE(utm_source, ''))) = 'meta'
            OR (
              LOWER(TRIM(COALESCE(utm_source, ''))) IN ('meta', 'facebook', 'fb', 'ig', 'instagram')
              AND LOWER(TRIM(COALESCE(utm_medium, ''))) IN ('paid', 'paid_social', 'cpc', 'ppc', 'ads')
            )`
      )
      .run() as { changes?: number | bigint } | undefined;
    const engRes = db
      .prepare(
        `DELETE FROM site_page_engagement
         WHERE LOWER(TRIM(COALESCE(utm_source, ''))) = 'meta'`
      )
      .run() as { changes?: number | bigint } | undefined;
    return {
      deletedPageviews: Number(pvRes?.changes || 0),
      deletedEngagement: Number(engRes?.changes || 0),
    };
  } catch {
    return { deletedPageviews: 0, deletedEngagement: 0 };
  }
}

export function attachSessionToLead(sessionId: string | null | undefined, leadId: string): void {
  if (!sessionId || typeof sessionId !== 'string' || sessionId.trim().length < 6) return;
  const db = getDb();
  if (!db) return;
  const cleanSid = sessionId.trim().slice(0, 80);
  try {
    db.prepare(
      `UPDATE site_pageviews
       SET lead_ref_id = ?, lead_match_source = COALESCE(lead_match_source, 'form_session')
       WHERE session_id = ? AND (lead_ref_id IS NULL OR lead_ref_id = '')`
    ).run(leadId, cleanSid);
    db.prepare(
      `UPDATE site_page_engagement
       SET lead_ref_id = ?
       WHERE session_id = ? AND (lead_ref_id IS NULL OR lead_ref_id = '')`
    ).run(leadId, cleanSid);
  } catch {
    // Non-fatal
  }
}

function buildDayGrid(days: number): string[] {
  const out: string[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

function computeMedian(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? Math.round(sorted[mid])
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function getTrafficIntelligenceSummary(windowDays = 7): TrafficIntelligenceSummary {
  const days = Math.min(90, Math.max(1, Math.round(windowDays)));
  const grid = buildDayGrid(days);
  const empty: TrafficIntelligenceSummary = {
    windowDays: days,
    liveActiveVisitors: 0,
    totalPageviews: 0,
    uniqueVisitors: 0,
    highIntentViews: 0,
    identifiedCompaniesCount: 0,
    returningLeadsCount: 0,
    mobilePct: 0,
    filteredBotHits: 0,
    dailySeries: grid.map((day) => ({ day, pageviews: 0, uniqueVisitors: 0 })),
    topPages: [],
    topSources: [],
    topRegions: [],
    companyRadar: [],
    returningLeads: [],
    liveFeed: [],
  };

  const db = getDb();
  if (!db) return empty;

  const sinceIso = new Date(Date.now() - days * 86_400_000).toISOString();
  const sinceDay = grid[0];
  const liveCutoffIso = new Date(Date.now() - 15 * 60_000).toISOString();

  // 1. Hero Totals
  const totals = db
    .prepare(
      `SELECT
         COUNT(*) AS total_pv,
         COUNT(DISTINCT visitor_hash) AS uniq_v,
         SUM(CASE WHEN is_high_intent_page = 1 THEN 1 ELSE 0 END) AS hi_pv,
         COUNT(DISTINCT CASE WHEN is_business_network = 1 AND org_name IS NOT NULL THEN org_name END) AS biz_orgs,
         COUNT(DISTINCT CASE WHEN lead_ref_id IS NOT NULL AND lead_ref_id != '' THEN lead_ref_id END) AS ret_leads,
         SUM(CASE WHEN device_type = 'mobile' THEN 1 ELSE 0 END) AS mobile_pv
       FROM site_pageviews
       WHERE created_at >= ?`
    )
    .get(sinceIso);

  const liveRow = db
    .prepare(
      `SELECT COUNT(DISTINCT visitor_hash) AS active_v
       FROM site_pageviews
       WHERE created_at >= ?`
    )
    .get(liveCutoffIso);

  const botRow = db
    .prepare(`SELECT COALESCE(SUM(hits), 0) AS total_bots FROM filtered_bot_log WHERE day >= ?`)
    .get(sinceDay);

  const totalPageviews = Number(totals?.total_pv || 0);
  const mobilePv = Number(totals?.mobile_pv || 0);
  const mobilePct = totalPageviews > 0 ? Math.round((mobilePv / totalPageviews) * 1000) / 10 : 0;

  // 2. Daily Series
  const dailyRows = db
    .prepare(
      `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS pv, COUNT(DISTINCT visitor_hash) AS uv
       FROM site_pageviews
       WHERE created_at >= ?
       GROUP BY 1`
    )
    .all(sinceIso);

  const dailyMap = new Map<string, { pv: number; uv: number }>();
  for (const r of dailyRows) {
    dailyMap.set(String(r.day), { pv: Number(r.pv || 0), uv: Number(r.uv || 0) });
  }
  const dailySeries = grid.map((day) => ({
    day,
    pageviews: dailyMap.get(day)?.pv || 0,
    uniqueVisitors: dailyMap.get(day)?.uv || 0,
  }));

  // 3. Top Pages
  const topPages: TopPageRow[] = db
    .prepare(
      `SELECT path, COUNT(*) AS pv, COUNT(DISTINCT visitor_hash) AS uv, MAX(is_high_intent_page) AS hi
       FROM site_pageviews
       WHERE created_at >= ?
       GROUP BY path
       ORDER BY pv DESC
       LIMIT 15`
    )
    .all(sinceIso)
    .map((r) => ({
      path: String(r.path),
      pageviews: Number(r.pv || 0),
      uniqueVisitors: Number(r.uv || 0),
      isHighIntent: Boolean(r.hi),
    }));

  // 4. Top Sources (UTM source -> classified referrer -> direct)
  const topSources: TopSourceRow[] = db
    .prepare(
      `SELECT
         COALESCE(NULLIF(LOWER(TRIM(utm_source)), ''), NULLIF(LOWER(TRIM(referrer_host)), ''), 'direct') AS src,
         COALESCE(
           NULLIF(LOWER(TRIM(utm_medium)), ''),
           NULLIF(LOWER(TRIM(referrer_medium)), ''),
           CASE WHEN click_id_type = 'gclid' THEN 'paid' WHEN referrer_host IS NOT NULL THEN 'referral' WHEN click_id_type = 'fbclid' THEN 'social' ELSE 'direct' END
         ) AS med,
         COUNT(*) AS pv,
         COUNT(DISTINCT visitor_hash) AS uv
       FROM site_pageviews
       WHERE created_at >= ?
       GROUP BY 1, 2
       ORDER BY pv DESC
       LIMIT 14`
    )
    .all(sinceIso)
    .map((r) => ({
      source: String(r.src),
      medium: String(r.med),
      pageviews: Number(r.pv || 0),
      uniqueVisitors: Number(r.uv || 0),
    }));

  // 5. Top Regions
  const topRegions: TopRegionRow[] = db
    .prepare(
      `SELECT
         COALESCE(NULLIF(TRIM(region), ''), 'Unknown') AS reg,
         COALESCE(NULLIF(TRIM(country_code), ''), '??') AS cc,
         COUNT(*) AS pv,
         COUNT(DISTINCT visitor_hash) AS uv
       FROM site_pageviews
       WHERE created_at >= ? AND (region IS NOT NULL OR country_code IS NOT NULL)
       GROUP BY 1, 2
       ORDER BY pv DESC
       LIMIT 10`
    )
    .all(sinceIso)
    .map((r) => ({
      region: String(r.reg),
      countryCode: String(r.cc),
      pageviews: Number(r.pv || 0),
      uniqueVisitors: Number(r.uv || 0),
    }));

  // 6. Company IP Radar
  const bizRows = db
    .prepare(
      `SELECT org_name, org_domain, city, region, country_code, path, visitor_hash, is_high_intent_page, created_at
       FROM site_pageviews
       WHERE created_at >= ? AND is_business_network = 1 AND org_name IS NOT NULL
       ORDER BY created_at DESC
       LIMIT 1000`
    )
    .all(sinceIso);

  const companyAgg = new Map<
    string,
    {
      orgName: string;
      orgDomain: string | null;
      city: string | null;
      region: string | null;
      countryCode: string | null;
      pageviews: number;
      visitors: Set<string>;
      highIntentViews: number;
      pages: Set<string>;
      lastSeen: string;
    }
  >();

  for (const r of bizRows) {
    const orgName = String(r.org_name);
    const key = orgName.toLowerCase();
    let entry = companyAgg.get(key);
    if (!entry) {
      entry = {
        orgName,
        orgDomain: (r.org_domain as string | null) ?? null,
        city: (r.city as string | null) ?? null,
        region: (r.region as string | null) ?? null,
        countryCode: (r.country_code as string | null) ?? null,
        pageviews: 0,
        visitors: new Set<string>(),
        highIntentViews: 0,
        pages: new Set<string>(),
        lastSeen: String(r.created_at),
      };
      companyAgg.set(key, entry);
    }
    entry.pageviews += 1;
    entry.visitors.add(String(r.visitor_hash));
    if (Number(r.is_high_intent_page) === 1) entry.highIntentViews += 1;
    entry.pages.add(String(r.path));
    if (String(r.created_at) > entry.lastSeen) entry.lastSeen = String(r.created_at);
  }

  const companyRadar: CompanyRadarRow[] = Array.from(companyAgg.values())
    .sort((a, b) => b.highIntentViews - a.highIntentViews || b.pageviews - a.pageviews)
    .slice(0, 30)
    .map((c) => ({
      orgName: c.orgName,
      orgDomain: c.orgDomain,
      city: c.city,
      region: c.region,
      countryCode: c.countryCode,
      pageviews: c.pageviews,
      uniqueVisitors: c.visitors.size,
      highIntentViews: c.highIntentViews,
      pagesVisited: Array.from(c.pages).slice(0, 8),
      lastSeen: c.lastSeen,
    }));

  // 7. Returning Named Leads (signed ?vt= tokens + session-matched form leads)
  const leadRows = db
    .prepare(
      `SELECT lead_ref_id, lead_match_source, path, is_high_intent_page, created_at
       FROM site_pageviews
       WHERE created_at >= ? AND lead_ref_id IS NOT NULL AND lead_ref_id != ''
       ORDER BY created_at DESC
       LIMIT 1000`
    )
    .all(sinceIso);

  const leadAgg = new Map<
    string,
    {
      leadId: string;
      matchSource: string | null;
      pageviews: number;
      highIntentViews: number;
      pages: Set<string>;
      lastSeen: string;
    }
  >();

  for (const r of leadRows) {
    const lid = String(r.lead_ref_id);
    let entry = leadAgg.get(lid);
    if (!entry) {
      entry = {
        leadId: lid,
        matchSource: (r.lead_match_source as string | null) ?? null,
        pageviews: 0,
        highIntentViews: 0,
        pages: new Set<string>(),
        lastSeen: String(r.created_at),
      };
      leadAgg.set(lid, entry);
    }
    entry.pageviews += 1;
    if (Number(r.is_high_intent_page) === 1) entry.highIntentViews += 1;
    entry.pages.add(String(r.path));
    if (r.lead_match_source === 'signed_token') entry.matchSource = 'signed_token';
    if (String(r.created_at) > entry.lastSeen) entry.lastSeen = String(r.created_at);
  }

  const returningLeads: ReturningLeadRow[] = [];
  for (const agg of leadAgg.values()) {
    const profile = resolveLeadProfileById(agg.leadId);
    returningLeads.push({
      leadId: agg.leadId,
      name: profile?.name || agg.leadId,
      company: profile?.company || null,
      email: profile?.email || null,
      arr: profile?.arr || null,
      kind: profile?.kind || 'outbound',
      status: profile?.status || 'active',
      funnel: profile?.funnel || null,
      matchSource: agg.matchSource,
      pageviews: agg.pageviews,
      highIntentViews: agg.highIntentViews,
      pagesVisited: Array.from(agg.pages).slice(0, 8),
      lastSeen: agg.lastSeen,
    });
  }
  returningLeads.sort((a, b) => (a.lastSeen < b.lastSeen ? 1 : -1));

  // 8. Live Visit Feed (last 35 human hits)
  const feedRows = db
    .prepare(
      `SELECT id, session_id, path, utm_source, utm_medium, referrer_host, referrer_medium,
              click_id_type, device_type, city, region, country_code, org_name,
              is_business_network, is_high_intent_page, lead_ref_id, created_at
       FROM site_pageviews
       WHERE created_at >= ?
       ORDER BY created_at DESC
       LIMIT 35`
    )
    .all(sinceIso);

  const profileCache = new Map<string, ResolvedLeadProfile | null>();
  const liveFeed: LiveVisitRow[] = feedRows.map((r) => {
    const lid = (r.lead_ref_id as string | null) || null;
    let profile: ResolvedLeadProfile | null = null;
    if (lid) {
      if (!profileCache.has(lid)) profileCache.set(lid, resolveLeadProfileById(lid));
      profile = profileCache.get(lid) || null;
    }
    const locParts = [r.city, r.region, r.country_code]
      .filter((v) => typeof v === 'string' && v.trim().length > 0)
      .map((v) => String(v));
    const source =
      (r.utm_source as string | null) || (r.referrer_host as string | null) || 'direct';
    const medium =
      (r.utm_medium as string | null) ||
      (r.referrer_medium as string | null) ||
      (r.click_id_type === 'gclid'
        ? 'paid'
        : r.referrer_host
          ? 'referral'
          : r.click_id_type === 'fbclid'
            ? 'social'
            : 'direct');

    return {
      id: Number(r.id),
      sessionId: String(r.session_id),
      path: String(r.path),
      source,
      medium,
      deviceType: String(r.device_type || 'desktop'),
      location: locParts.length ? locParts.join(', ') : null,
      orgName: (r.org_name as string | null) || null,
      isBusinessNetwork: Boolean(r.is_business_network),
      isHighIntentPage: Boolean(r.is_high_intent_page),
      leadId: lid,
      leadName: profile?.name || null,
      leadCompany: profile?.company || null,
      createdAt: String(r.created_at),
    };
  });

  return {
    windowDays: days,
    liveActiveVisitors: Number(liveRow?.active_v || 0),
    totalPageviews,
    uniqueVisitors: Number(totals?.uniq_v || 0),
    highIntentViews: Number(totals?.hi_pv || 0),
    identifiedCompaniesCount: Number(totals?.biz_orgs || 0),
    returningLeadsCount: Number(totals?.ret_leads || 0),
    mobilePct,
    filteredBotHits: Number(botRow?.total_bots || 0),
    dailySeries,
    topPages,
    topSources,
    topRegions,
    companyRadar,
    returningLeads: returningLeads.slice(0, 40),
    liveFeed,
  };
}

export function getPageEngagementDiagnostics(windowDays = 7): PageEngagementDiagnostics {
  const days = Math.min(90, Math.max(1, Math.round(windowDays)));
  const empty: PageEngagementDiagnostics = {
    windowDays: days,
    pages: [],
    diagnosticFunnel: DIAGNOSTIC_STEPS.map((s) => ({ ...s, sessions: 0 })),
    auditFunnel: AUDIT_STEPS.map((s) => ({ ...s, sessions: 0 })),
    nearMisses: [],
  };

  const db = getDb();
  if (!db) return empty;

  const sinceIso = new Date(Date.now() - days * 86_400_000).toISOString();

  // 1. Summary engagement metrics grouped by path & session (take max dwell/scroll per session)
  const summaryRows = db
    .prepare(
      `SELECT path, session_id, visitor_hash, device_type, dwell_sec, max_scroll_pct, section_dwell_json
       FROM site_page_engagement
       WHERE created_at >= ? AND event_kind = 'summary'`
    )
    .all(sinceIso);

  const byPathSessions = new Map<
    string,
    Map<
      string,
      {
        visitorHash: string;
        deviceType: string;
        dwellSec: number;
        maxScrollPct: number;
        sections: Record<string, number>;
      }
    >
  >();

  for (const r of summaryRows) {
    const p = String(r.path);
    const sid = String(r.session_id);
    let pathMap = byPathSessions.get(p);
    if (!pathMap) {
      pathMap = new Map();
      byPathSessions.set(p, pathMap);
    }
    const existing = pathMap.get(sid) || {
      visitorHash: String(r.visitor_hash),
      deviceType: String(r.device_type || 'desktop'),
      dwellSec: 0,
      maxScrollPct: 0,
      sections: {},
    };
    existing.dwellSec = Math.max(existing.dwellSec, Number(r.dwell_sec || 0));
    existing.maxScrollPct = Math.max(existing.maxScrollPct, Number(r.max_scroll_pct || 0));
    if (typeof r.section_dwell_json === 'string' && r.section_dwell_json) {
      try {
        const parsed = JSON.parse(r.section_dwell_json) as Record<string, number>;
        for (const [secKey, secVal] of Object.entries(parsed)) {
          if (typeof secVal === 'number' && Number.isFinite(secVal)) {
            existing.sections[secKey] = Math.max(existing.sections[secKey] || 0, secVal);
          }
        }
      } catch {
        // Ignore malformed JSON
      }
    }
    pathMap.set(sid, existing);
  }

  // 2. Micro-interactions grouped by path
  const interactionRows = db
    .prepare(
      `SELECT path, event_name, COALESCE(target_id, 'default') AS tid, COUNT(*) AS clicks, COUNT(DISTINCT session_id) AS sessions
       FROM site_page_engagement
       WHERE created_at >= ? AND event_kind = 'interaction' AND event_name IS NOT NULL
       GROUP BY path, event_name, tid
       ORDER BY clicks DESC`
    )
    .all(sinceIso);

  const interactionsByPath = new Map<string, PageInteractionRow[]>();
  for (const r of interactionRows) {
    const p = String(r.path);
    const list = interactionsByPath.get(p) || [];
    if (list.length < 12) {
      list.push({
        eventName: String(r.event_name),
        targetId: String(r.tid),
        clicks: Number(r.clicks || 0),
        sessions: Number(r.sessions || 0),
      });
    }
    interactionsByPath.set(p, list);
  }

  const trackedPaths = new Set<string>([
    ...byPathSessions.keys(),
    ...interactionsByPath.keys(),
  ]);

  const pages: PageEngagementRow[] = [];
  for (const p of trackedPaths) {
    const sessionMap = byPathSessions.get(p);
    const sessList = sessionMap ? Array.from(sessionMap.values()) : [];
    const sessCount = sessList.length;
    const uniqueVisitors = new Set(sessList.map((s) => s.visitorHash)).size;
    const mobileCount = sessList.filter((s) => s.deviceType === 'mobile').length;
    const dwells = sessList.map((s) => s.dwellSec);
    const scrolls = sessList.map((s) => s.maxScrollPct);
    const avgDwell =
      sessCount > 0 ? Math.round(dwells.reduce((a, b) => a + b, 0) / sessCount) : 0;
    const scroll50 =
      sessCount > 0 ? Math.round((scrolls.filter((s) => s >= 50).length / sessCount) * 100) : 0;
    const scroll75 =
      sessCount > 0 ? Math.round((scrolls.filter((s) => s >= 75).length / sessCount) * 100) : 0;
    const engaged =
      sessCount > 0
        ? Math.round(
            (sessList.filter((s) => s.dwellSec >= 15 || s.maxScrollPct >= 50).length / sessCount) *
              100
          )
        : 0;

    // Aggregate sections
    const secTotals = new Map<string, { viewers: number; sumSec: number }>();
    for (const s of sessList) {
      for (const [secId, secVal] of Object.entries(s.sections)) {
        const cur = secTotals.get(secId) || { viewers: 0, sumSec: 0 };
        cur.viewers += 1;
        cur.sumSec += secVal;
        secTotals.set(secId, cur);
      }
    }

    const sections: SectionDwellRow[] = Array.from(secTotals.entries())
      .map(([sectionId, v]) => ({
        sectionId,
        viewers: v.viewers,
        viewerPct: sessCount > 0 ? Math.round((v.viewers / sessCount) * 100) : 0,
        avgSec: v.viewers > 0 ? Math.round(v.sumSec / v.viewers) : 0,
      }))
      .sort((a, b) => b.avgSec - a.avgSec);

    pages.push({
      path: p,
      sessions: sessCount,
      uniqueVisitors,
      mobilePct: sessCount > 0 ? Math.round((mobileCount / sessCount) * 100) : 0,
      medianDwellSec: computeMedian(dwells),
      avgDwellSec: avgDwell,
      medianScrollPct: computeMedian(scrolls),
      scroll50Pct: scroll50,
      scroll75Pct: scroll75,
      engagedSessionsPct: engaged,
      sections,
      interactions: interactionsByPath.get(p) || [],
    });
  }
  pages.sort((a, b) => {
    if (b.sessions !== a.sessions) return b.sessions - a.sessions;
    const aClicks = a.interactions.reduce((sum, i) => sum + i.clicks, 0);
    const bClicks = b.interactions.reduce((sum, i) => sum + i.clicks, 0);
    return bClicks - aClicks;
  });

  // 3. Funnel Step Drop-Off & Near-Misses for /diagnostic and /audit
  const diagLandedSessions = new Set<string>(
    db
      .prepare(
        `SELECT DISTINCT session_id FROM site_pageviews WHERE created_at >= ? AND path = '/diagnostic'`
      )
      .all(sinceIso)
      .map((r) => String(r.session_id))
  );
  const auditLandedSessions = new Set<string>(
    db
      .prepare(
        `SELECT DISTINCT session_id FROM site_pageviews WHERE created_at >= ? AND path = '/audit'`
      )
      .all(sinceIso)
      .map((r) => String(r.session_id))
  );

  const funnelRows = db
    .prepare(
      `SELECT session_id, path, event_name, meta_json, device_type, utm_source, lead_ref_id, created_at
       FROM site_page_engagement
       WHERE created_at >= ? AND event_kind = 'funnel_step' AND path IN ('/diagnostic', '/audit')
       ORDER BY created_at ASC`
    )
    .all(sinceIso);

  const diagStepsBySession = new Map<string, Set<string>>();
  const auditStepsBySession = new Map<string, Set<string>>();

  const sessionDetails = new Map<
    string,
    {
      funnel: '/diagnostic' | '/audit';
      furthestStep: string;
      furthestRank: number;
      submitted: boolean;
      arr: string | null;
      role: string | null;
      bottleneck: string | null;
      score: number | null;
      source: string;
      deviceType: string;
      lastSeen: string;
    }
  >();

  for (const sid of diagLandedSessions) {
    diagStepsBySession.set(sid, new Set(['landed']));
  }
  for (const sid of auditLandedSessions) {
    auditStepsBySession.set(sid, new Set(['landed']));
  }

  for (const r of funnelRows) {
    const sid = String(r.session_id);
    const p = String(r.path) as '/diagnostic' | '/audit';
    const stepKey = String(r.event_name || '');
    const rankMap = p === '/diagnostic' ? DIAGNOSTIC_STEP_RANK : AUDIT_STEP_RANK;
    const stepSetMap = p === '/diagnostic' ? diagStepsBySession : auditStepsBySession;

    let set = stepSetMap.get(sid);
    if (!set) {
      set = new Set(['landed']);
      stepSetMap.set(sid, set);
    }
    set.add(stepKey);

    let meta: Record<string, unknown> = {};
    if (typeof r.meta_json === 'string' && r.meta_json) {
      try {
        meta = JSON.parse(r.meta_json) as Record<string, unknown>;
      } catch {
        meta = {};
      }
    }

    const detailKey = `${p}:${sid}`;
    const existing = sessionDetails.get(detailKey) || {
      funnel: p,
      furthestStep: 'landed',
      furthestRank: 0,
      submitted: false,
      arr: null,
      role: null,
      bottleneck: null,
      score: null,
      source: String(r.utm_source || 'direct'),
      deviceType: String(r.device_type || 'desktop'),
      lastSeen: String(r.created_at),
    };

    const rank = rankMap[stepKey] ?? -1;
    if (rank >= existing.furthestRank) {
      existing.furthestRank = rank;
      existing.furthestStep = stepKey;
    }
    if (stepKey === 'submitted' || r.lead_ref_id) {
      existing.submitted = true;
    }
    if (typeof meta.arr === 'string' && meta.arr) existing.arr = meta.arr;
    if (typeof meta.role === 'string' && meta.role) existing.role = meta.role;
    if (typeof meta.bottleneck === 'string' && meta.bottleneck) existing.bottleneck = meta.bottleneck;
    if (typeof meta.score === 'number' && Number.isFinite(meta.score)) existing.score = meta.score;
    if (String(r.created_at) > existing.lastSeen) existing.lastSeen = String(r.created_at);

    sessionDetails.set(detailKey, existing);
  }

  const diagnosticFunnel: FunnelStepCount[] = DIAGNOSTIC_STEPS.map((step) => {
    let count = 0;
    const minRank = DIAGNOSTIC_STEP_RANK[step.key];
    for (const steps of diagStepsBySession.values()) {
      const maxReached = Math.max(
        0,
        ...Array.from(steps).map((k) => DIAGNOSTIC_STEP_RANK[k] ?? -1)
      );
      if (maxReached >= minRank) count += 1;
    }
    return { key: step.key, label: step.label, sessions: count };
  });

  const auditFunnel: FunnelStepCount[] = AUDIT_STEPS.map((step) => {
    let count = 0;
    const minRank = AUDIT_STEP_RANK[step.key];
    for (const steps of auditStepsBySession.values()) {
      const maxReached = Math.max(
        0,
        ...Array.from(steps).map((k) => AUDIT_STEP_RANK[k] ?? -1)
      );
      if (maxReached >= minRank) count += 1;
    }
    return { key: step.key, label: step.label, sessions: count };
  });

  // Enrich near-misses with orgName/location from their pageview session
  const nearMisses: NearMissSessionRow[] = [];
  const stepLabelLookup = new Map<string, string>([
    ...DIAGNOSTIC_STEPS.map((s) => [s.key, s.label] as const),
    ...AUDIT_STEPS.map((s) => [s.key, s.label] as const),
  ]);

  for (const [detailKey, item] of sessionDetails.entries()) {
    if (item.submitted) continue;
    if (item.furthestRank < 1) continue; // Only sessions that actually interacted past landing
    const sessionId = detailKey.split(':').slice(1).join(':');

    const pvMeta = db
      .prepare(
        `SELECT org_name, is_business_network, city, region, country_code, utm_source, referrer_host
         FROM site_pageviews
         WHERE session_id = ?
         ORDER BY created_at DESC
         LIMIT 1`
      )
      .get(sessionId);

    const locParts = [pvMeta?.city, pvMeta?.region, pvMeta?.country_code]
      .filter((v) => typeof v === 'string' && v.trim().length > 0)
      .map((v) => String(v));

    nearMisses.push({
      sessionId,
      funnel: item.funnel,
      furthestStep: item.furthestStep,
      furthestLabel: stepLabelLookup.get(item.furthestStep) || item.furthestStep,
      arr: item.arr,
      role: item.role,
      bottleneck: item.bottleneck,
      score: item.score,
      source:
        (pvMeta?.utm_source as string | null) ||
        (pvMeta?.referrer_host as string | null) ||
        item.source ||
        'direct',
      deviceType: item.deviceType,
      orgName:
        pvMeta && Number(pvMeta.is_business_network) === 1
          ? (pvMeta.org_name as string | null)
          : null,
      location: locParts.length ? locParts.join(', ') : null,
      lastSeen: item.lastSeen,
    });
  }

  nearMisses.sort((a, b) => (a.lastSeen < b.lastSeen ? 1 : -1));

  return {
    windowDays: days,
    pages: pages.slice(0, 30),
    diagnosticFunnel,
    auditFunnel,
    nearMisses: nearMisses.slice(0, 30),
  };
}

export function getLeadActivityTimeline(
  leadId: string,
  sessionId?: string | null
): {
  profile: ResolvedLeadProfile | null;
  events: LeadTimelineEvent[];
  pagesVisitedCount: number;
  totalDwellSec: number;
} {
  const profile = resolveLeadProfileById(leadId);
  const db = getDb();
  if (!db) {
    return { profile, events: [], pagesVisitedCount: 0, totalDwellSec: 0 };
  }

  const pvRows = sessionId
    ? db
        .prepare(
          `SELECT path, utm_source, referrer_host, device_type, city, region, org_name, is_business_network, created_at
           FROM site_pageviews
           WHERE lead_ref_id = ? OR session_id = ?
           ORDER BY created_at DESC
           LIMIT 100`
        )
        .all(leadId, sessionId)
    : db
        .prepare(
          `SELECT path, utm_source, referrer_host, device_type, city, region, org_name, is_business_network, created_at
           FROM site_pageviews
           WHERE lead_ref_id = ?
           ORDER BY created_at DESC
           LIMIT 100`
        )
        .all(leadId);

  const engRows = sessionId
    ? db
        .prepare(
          `SELECT session_id, path, event_kind, event_name, target_id, dwell_sec, max_scroll_pct, meta_json, device_type, utm_source, created_at
           FROM site_page_engagement
           WHERE lead_ref_id = ? OR session_id = ?
           ORDER BY created_at DESC
           LIMIT 100`
        )
        .all(leadId, sessionId)
    : db
        .prepare(
          `SELECT session_id, path, event_kind, event_name, target_id, dwell_sec, max_scroll_pct, meta_json, device_type, utm_source, created_at
           FROM site_page_engagement
           WHERE lead_ref_id = ?
           ORDER BY created_at DESC
           LIMIT 100`
        )
        .all(leadId);

  const events: LeadTimelineEvent[] = [];
  const bestSummaryByVisit = new Map<
    string,
    {
      path: string;
      dwell: number;
      scroll: number;
      deviceType: string | null;
      source: string | null;
      createdAt: string;
    }
  >();

  for (const r of pvRows) {
    const loc = [r.city, r.region].filter(Boolean).map(String).join(', ') || null;
    events.push({
      type: 'pageview',
      path: String(r.path),
      label: `Viewed ${String(r.path)}`,
      detail: null,
      deviceType: (r.device_type as string | null) || null,
      source: (r.utm_source as string | null) || (r.referrer_host as string | null) || 'direct',
      location: loc,
      orgName: Number(r.is_business_network) === 1 ? ((r.org_name as string | null) || null) : null,
      createdAt: String(r.created_at),
    });
  }

  for (const r of engRows) {
    const kind = String(r.event_kind);
    if (kind === 'summary') {
      const visitKey = `${String(r.session_id)}:${String(r.path)}`;
      const dwell = Number(r.dwell_sec || 0);
      const scroll = Number(r.max_scroll_pct || 0);
      const createdAt = String(r.created_at);
      const existing = bestSummaryByVisit.get(visitKey);
      if (!existing) {
        bestSummaryByVisit.set(visitKey, {
          path: String(r.path),
          dwell,
          scroll,
          deviceType: (r.device_type as string | null) || null,
          source: (r.utm_source as string | null) || null,
          createdAt,
        });
      } else {
        existing.dwell = Math.max(existing.dwell, dwell);
        existing.scroll = Math.max(existing.scroll, scroll);
        if (createdAt > existing.createdAt) existing.createdAt = createdAt;
      }
    } else {
      const detailParts: string[] = [];
      if (r.target_id) detailParts.push(String(r.target_id));
      if (typeof r.meta_json === 'string' && r.meta_json) {
        try {
          const parsed = JSON.parse(r.meta_json) as Record<string, unknown>;
          for (const [k, v] of Object.entries(parsed)) {
            if (v !== null && v !== undefined && v !== '') detailParts.push(`${k}: ${v}`);
          }
        } catch {
          // ignore
        }
      }
      events.push({
        type: kind === 'funnel_step' ? 'funnel_step' : 'interaction',
        path: String(r.path),
        label: String(r.event_name || kind),
        detail: detailParts.length ? detailParts.join(' · ') : null,
        deviceType: (r.device_type as string | null) || null,
        source: (r.utm_source as string | null) || null,
        location: null,
        orgName: null,
        createdAt: String(r.created_at),
      });
    }
  }

  let totalDwellSec = 0;
  for (const visit of bestSummaryByVisit.values()) {
    totalDwellSec += visit.dwell;
    events.push({
      type: 'engagement_summary',
      path: visit.path,
      label: `Read ${visit.path} (${visit.dwell}s, ${visit.scroll}% scroll)`,
      detail: null,
      deviceType: visit.deviceType,
      source: visit.source,
      location: null,
      orgName: null,
      createdAt: visit.createdAt,
    });
  }

  events.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return {
    profile,
    events: events.slice(0, 80),
    pagesVisitedCount: pvRows.length,
    totalDwellSec,
  };
}

export interface CapiRetryRow {
  eventId: string;
  eventName: string;
  payloadJson: string;
  attempts: number;
  createdAt: string;
}

export function recordCapiAttempt(input: {
  eventId: string;
  eventName: string;
  payloadJson: string;
  status: 'sent' | 'retry_pending' | 'failed_permanent' | 'unconfigured';
  attempts: number;
  lastError?: string | null;
  nextRetryAt?: string | null;
  sentAt?: string | null;
}): void {
  const db = getDb();
  if (!db) return;
  try {
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO capi_event_log (
        event_id, event_name, payload_json, status, attempts, last_error, next_retry_at, created_at, sent_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(event_id) DO UPDATE SET
        payload_json = excluded.payload_json,
        status = excluded.status,
        attempts = excluded.attempts,
        last_error = excluded.last_error,
        next_retry_at = excluded.next_retry_at,
        sent_at = COALESCE(excluded.sent_at, capi_event_log.sent_at)`
    ).run(
      input.eventId,
      input.eventName,
      input.payloadJson,
      input.status,
      Math.max(1, input.attempts),
      input.lastError ?? null,
      input.nextRetryAt ?? null,
      now,
      input.sentAt ?? null
    );
  } catch {
    // Non-fatal ledger failure
  }
}

export function listDueCapiRetries(limit = 20): CapiRetryRow[] {
  const db = getDb();
  if (!db) return [];
  try {
    const nowIso = new Date().toISOString();
    const sevenDaysAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    // Expire any stale retries older than Meta's 7-day CAPI freshness limit
    db.prepare(
      `UPDATE capi_event_log
       SET status = 'failed_permanent', last_error = COALESCE(last_error, 'Expired (>7d CAPI window)'), next_retry_at = NULL
       WHERE status = 'retry_pending' AND created_at < ?`
    ).run(sevenDaysAgoIso);

    const rows = db
      .prepare(
        `SELECT event_id, event_name, payload_json, attempts, created_at
         FROM capi_event_log
         WHERE status = 'retry_pending'
           AND (next_retry_at IS NULL OR next_retry_at <= ?)
         ORDER BY created_at ASC
         LIMIT ?`
      )
      .all(nowIso, Math.max(1, Math.min(limit, 50)));

    return rows.map((r) => ({
      eventId: String(r.event_id),
      eventName: String(r.event_name),
      payloadJson: String(r.payload_json),
      attempts: Number(r.attempts || 1),
      createdAt: String(r.created_at),
    }));
  } catch {
    return [];
  }
}

export function getCapiLedgerStats(): {
  sentLast7d: number;
  retryPending: number;
  failedPermanent: number;
} {
  const db = getDb();
  if (!db) return { sentLast7d: 0, retryPending: 0, failedPermanent: 0 };
  try {
    const sevenDaysAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const sentRow = db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM capi_event_log WHERE status = 'sent' AND created_at >= ?`
      )
      .get(sevenDaysAgoIso);
    const pendingRow = db
      .prepare(`SELECT COUNT(*) AS cnt FROM capi_event_log WHERE status = 'retry_pending'`)
      .get();
    const failedRow = db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM capi_event_log WHERE status = 'failed_permanent' AND created_at >= ?`
      )
      .get(sevenDaysAgoIso);

    return {
      sentLast7d: Number(sentRow?.cnt || 0),
      retryPending: Number(pendingRow?.cnt || 0),
      failedPermanent: Number(failedRow?.cnt || 0),
    };
  } catch {
    return { sentLast7d: 0, retryPending: 0, failedPermanent: 0 };
  }
}
