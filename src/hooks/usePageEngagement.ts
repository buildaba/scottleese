'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  isSuppressedAnalyticsPath,
  sendFirstPartyEngagement,
} from '@/lib/firstPartyAnalytics';

export interface UsePageEngagementOptions {
  path: string;
  variant?: string | null;
  enabled?: boolean;
}

const FIRST_CHECKPOINT_MS = 12_000;
const SECOND_CHECKPOINT_MS = 45_000;
const CLICK_DEDUPE_MS = 800;

const INTERNAL_CONVERSION_PATH_RE =
  /^\/(audit|advisory|talent|speaking|media|case-studies|events|invest|newsletter|books|brief)(\/|$)/i;
const CONVERSION_HASH_RE =
  /^#(contact|pricing|booking|portal|tickets|sponsorships|talk|packages|get-started|apply-bench|endorsements)$/i;

function sanitizeSymbolic(raw: string): string | null {
  const cleaned = raw
    .trim()
    .replace(/#/g, ':')
    .replace(/[^a-zA-Z0-9:/_.-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[_:-]+|[_:-]+$/g, '')
    .slice(0, 64);
  return cleaned.length > 0 ? cleaned : null;
}

function classifyClickTarget(
  target: EventTarget | null,
  currentPath: string
): { eventName: string; targetId: string; sectionId: string | null } | null {
  if (!(target instanceof Element)) return null;

  const sectionEl = target.closest('[data-track-section]');
  const sectionFromDom = sectionEl?.getAttribute('data-track-section')?.trim() || null;

  // 1. Explicit [data-track-cta] takes priority (buttons, modals, tier cards, etc.)
  const explicitEl = target.closest('[data-track-cta]');
  if (explicitEl) {
    const rawCta = explicitEl.getAttribute('data-track-cta') || '';
    const targetId = sanitizeSymbolic(rawCta);
    if (!targetId) return null;
    const rawEvent = explicitEl.getAttribute('data-track-event') || 'cta_click';
    const eventName = sanitizeSymbolic(rawEvent) || 'cta_click';
    return {
      eventName,
      targetId,
      sectionId: sectionFromDom ? sanitizeSymbolic(sectionFromDom) : null,
    };
  }

  // 2. High-signal anchor clicks (mailto, PDF, Cal.com, external authority/social, internal BOFU/CTA links)
  const anchor = target.closest('a[href]');
  if (!anchor) return null;

  const rawHref = (anchor.getAttribute('href') || '').trim();
  if (!rawHref || rawHref.startsWith('javascript:')) return null;

  const inferredSection =
    sectionFromDom ||
    (anchor.closest('header, nav')
      ? 'site_nav'
      : anchor.closest('footer')
        ? 'site_footer'
        : null);
  const sectionId = inferredSection ? sanitizeSymbolic(inferredSection) : null;

  if (rawHref.toLowerCase().startsWith('mailto:')) {
    const addr = rawHref.slice(7).split('?')[0].trim().toLowerCase();
    const label = addr.replace(/@/g, '_at_').replace(/\.[a-z]{2,}$/, '');
    const targetId = sanitizeSymbolic(label) || 'email';
    return { eventName: 'mailto_click', targetId, sectionId };
  }

  if (rawHref.startsWith('#')) {
    if (!CONVERSION_HASH_RE.test(rawHref)) return null;
    const targetId = sanitizeSymbolic(`jump:${rawHref.slice(1)}`);
    if (!targetId) return null;
    return { eventName: 'cta_click', targetId, sectionId };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawHref, window.location.href);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;

  if (/\.pdf$/i.test(parsed.pathname)) {
    const filename = parsed.pathname.split('/').pop() || 'document.pdf';
    const targetId = sanitizeSymbolic(filename) || 'document.pdf';
    return { eventName: 'pdf_download', targetId, sectionId };
  }

  const isExternal = parsed.origin !== window.location.origin;
  if (isExternal) {
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'cal.com' || host.endsWith('.cal.com') || host === 'calendly.com') {
      const targetId = sanitizeSymbolic(`${host}${parsed.pathname}`) || host;
      return { eventName: 'booking_link_click', targetId, sectionId };
    }
    const targetId = sanitizeSymbolic(host);
    if (!targetId) return null;
    return { eventName: 'outbound_click', targetId, sectionId };
  }

  // Same-origin internal link
  const destPath = parsed.pathname.replace(/\/+$/, '') || '/';
  const normalizedCurrent = currentPath.replace(/\/+$/, '') || '/';
  const destHash = parsed.hash || '';

  // Same-page hash jump to a conversion section
  if (destPath === normalizedCurrent && destHash && CONVERSION_HASH_RE.test(destHash)) {
    const targetId = sanitizeSymbolic(`jump:${destHash.slice(1)}`);
    if (!targetId) return null;
    return { eventName: 'cta_click', targetId, sectionId };
  }

  if (INTERNAL_CONVERSION_PATH_RE.test(destPath)) {
    const combined = destHash ? `${destPath}:${destHash.slice(1)}` : destPath;
    const targetId = sanitizeSymbolic(combined);
    if (!targetId) return null;
    const isChromeNav = Boolean(anchor.closest('header, nav, footer'));
    return {
      eventName: isChromeNav ? 'nav_click' : 'cta_click',
      targetId,
      sectionId,
    };
  }

  return null;
}

function computeScrollPct(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  const docEl = document.documentElement;
  const scrollHeight = Math.max(docEl.scrollHeight, document.body?.scrollHeight ?? 0);
  const viewportHeight = window.innerHeight || docEl.clientHeight || 0;
  if (scrollHeight <= 0) return 0;
  if (scrollHeight <= viewportHeight) return 100;
  const reached = window.scrollY + viewportHeight;
  return Math.max(0, Math.min(100, Math.round((reached / scrollHeight) * 100)));
}

/**
 * Tracks active visible dwell time, max scroll depth, per-section visible seconds
 * (`[data-track-section="<id>"]`), automatic CTA / outbound / PDF / mailto clicks,
 * and step-by-step funnel progression across public pages.
 */
export function usePageEngagement({
  path,
  variant,
  enabled = true,
}: UsePageEngagementOptions) {
  const variantRef = useRef<string | null>(variant ?? null);
  useEffect(() => {
    variantRef.current = variant ?? null;
  }, [variant]);

  const activeMsRef = useRef<number>(0);
  const lastActiveTickRef = useRef<number | null>(null);
  const maxScrollPctRef = useRef<number>(0);
  const sectionMsRef = useRef<Map<string, number>>(new Map());
  const visibleSectionsRef = useRef<Map<string, number>>(new Map());
  const lastFlushedKeyRef = useRef<string>('');
  const lastClickRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });

  const pauseTimers = useCallback((now: number) => {
    if (lastActiveTickRef.current !== null) {
      activeMsRef.current += Math.max(0, now - lastActiveTickRef.current);
      lastActiveTickRef.current = null;
    }
    for (const [sectionId, startedAt] of visibleSectionsRef.current.entries()) {
      const prev = sectionMsRef.current.get(sectionId) ?? 0;
      sectionMsRef.current.set(sectionId, prev + Math.max(0, now - startedAt));
    }
    visibleSectionsRef.current.clear();
  }, []);

  const snapshotMetrics = useCallback(() => {
    const now = Date.now();
    let totalMs = activeMsRef.current;
    if (lastActiveTickRef.current !== null) {
      totalMs += Math.max(0, now - lastActiveTickRef.current);
    }

    const sectionDwell: Record<string, number> = {};
    const keys = new Set<string>([
      ...sectionMsRef.current.keys(),
      ...visibleSectionsRef.current.keys(),
    ]);
    for (const key of keys) {
      let ms = sectionMsRef.current.get(key) ?? 0;
      const activeStart = visibleSectionsRef.current.get(key);
      if (activeStart !== undefined) ms += Math.max(0, now - activeStart);
      const sec = Math.round(ms / 1000);
      if (sec > 0) sectionDwell[key] = Math.min(3600, sec);
    }

    return {
      dwellSec: Math.min(3600, Math.round(totalMs / 1000)),
      maxScrollPct: Math.max(maxScrollPctRef.current, computeScrollPct()),
      sectionDwell,
    };
  }, []);

  const flushSummary = useCallback(() => {
    if (!enabled || typeof window === 'undefined' || isSuppressedAnalyticsPath(path)) return;
    const { dwellSec, maxScrollPct, sectionDwell } = snapshotMetrics();

    if (dwellSec === 0 && Object.keys(sectionDwell).length === 0) return;

    const flushKey = `${dwellSec}:${maxScrollPct}:${Object.entries(sectionDwell)
      .map(([k, v]) => `${k}=${v}`)
      .join(',')}`;
    if (flushKey === lastFlushedKeyRef.current) return;
    lastFlushedKeyRef.current = flushKey;

    sendFirstPartyEngagement({
      path,
      event_kind: 'summary',
      page_variant: variantRef.current,
      dwell_sec: dwellSec,
      max_scroll_pct: maxScrollPct,
      section_dwell: sectionDwell,
    });
  }, [enabled, path, snapshotMetrics]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof document === 'undefined') return;
    if (isSuppressedAnalyticsPath(path)) return;

    activeMsRef.current = 0;
    lastActiveTickRef.current = document.visibilityState === 'visible' ? Date.now() : null;
    maxScrollPctRef.current = 0;
    sectionMsRef.current = new Map();
    visibleSectionsRef.current = new Map();
    lastFlushedKeyRef.current = '';

    // Wait briefly for SPA route scroll-to-top to settle before capturing initial scroll depth
    const initScrollTimer = window.setTimeout(() => {
      maxScrollPctRef.current = Math.max(maxScrollPctRef.current, computeScrollPct());
    }, 250);

    let scrollRafId: number | null = null;
    const handleScroll = () => {
      if (scrollRafId !== null) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = null;
        const pct = computeScrollPct();
        if (pct > maxScrollPctRef.current) maxScrollPctRef.current = pct;
      });
    };

    const observedNodes = new Set<Element>();
    const intersectingBySection = new Map<string, Set<Element>>();
    let io: IntersectionObserver | null = null;

    const attachSections = () => {
      if (!io) return;
      document.querySelectorAll('[data-track-section]').forEach((node) => {
        if (!observedNodes.has(node)) {
          observedNodes.add(node);
          io?.observe(node);
        }
      });
    };

    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const now = Date.now();
          const isVisible = document.visibilityState === 'visible';
          for (const entry of entries) {
            const sectionId = entry.target.getAttribute('data-track-section')?.trim();
            if (!sectionId) continue;

            let activeEls = intersectingBySection.get(sectionId);
            if (!activeEls) {
              activeEls = new Set<Element>();
              intersectingBySection.set(sectionId, activeEls);
            }

            if (entry.isIntersecting) {
              activeEls.add(entry.target);
              if (isVisible && !visibleSectionsRef.current.has(sectionId)) {
                visibleSectionsRef.current.set(sectionId, now);
              }
            } else {
              activeEls.delete(entry.target);
              if (activeEls.size === 0) {
                const startedAt = visibleSectionsRef.current.get(sectionId);
                if (startedAt !== undefined) {
                  const prev = sectionMsRef.current.get(sectionId) ?? 0;
                  sectionMsRef.current.set(sectionId, prev + Math.max(0, now - startedAt));
                  visibleSectionsRef.current.delete(sectionId);
                }
              }
            }
          }
        },
        { threshold: [0.25] }
      );
      attachSections();
    }

    const fastRescanTimer = window.setTimeout(attachSections, 300);
    const rescanTimer = window.setTimeout(attachSections, 1_500);
    const firstCheckpointTimer = window.setTimeout(flushSummary, FIRST_CHECKPOINT_MS);
    const secondCheckpointTimer = window.setTimeout(flushSummary, SECOND_CHECKPOINT_MS);

    const handleClick = (event: MouseEvent) => {
      try {
        const hit = classifyClickTarget(event.target, path);
        if (!hit) return;
        const now = Date.now();
        const dedupeKey = `${hit.eventName}:${hit.targetId}:${hit.sectionId || ''}`;
        if (
          lastClickRef.current.key === dedupeKey &&
          now - lastClickRef.current.at < CLICK_DEDUPE_MS
        ) {
          return;
        }
        lastClickRef.current = { key: dedupeKey, at: now };

        sendFirstPartyEngagement({
          path,
          event_kind: 'interaction',
          page_variant: variantRef.current,
          event_name: hit.eventName,
          target_id: hit.targetId,
          section_id: hit.sectionId,
        });
      } catch {
        // Non-blocking telemetry
      }
    };

    const handleVisibilityChange = () => {
      const now = Date.now();
      if (document.visibilityState === 'hidden') {
        pauseTimers(now);
        flushSummary();
      } else {
        lastActiveTickRef.current = now;
        for (const [sectionId, els] of intersectingBySection.entries()) {
          if (els.size > 0 && !visibleSectionsRef.current.has(sectionId)) {
            visibleSectionsRef.current.set(sectionId, now);
          }
        }
      }
    };

    const handlePageHide = () => {
      pauseTimers(Date.now());
      flushSummary();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('click', handleClick, { capture: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearTimeout(initScrollTimer);
      window.clearTimeout(fastRescanTimer);
      window.clearTimeout(rescanTimer);
      window.clearTimeout(firstCheckpointTimer);
      window.clearTimeout(secondCheckpointTimer);
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClick, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      io?.disconnect();
      pauseTimers(Date.now());
      flushSummary();
    };
  }, [enabled, path, flushSummary, pauseTimers]);

  const trackInteraction = useCallback(
    (eventName: string, opts?: { targetId?: string; sectionId?: string }) => {
      if (!enabled || isSuppressedAnalyticsPath(path)) return;
      sendFirstPartyEngagement({
        path,
        event_kind: 'interaction',
        page_variant: variantRef.current,
        event_name: eventName,
        target_id: opts?.targetId ?? null,
        section_id: opts?.sectionId ?? null,
      });
    },
    [enabled, path]
  );

  const trackFunnelStep = useCallback(
    (stepKey: string, meta?: Record<string, string | number | boolean | null>) => {
      if (!enabled || isSuppressedAnalyticsPath(path)) return;
      sendFirstPartyEngagement({
        path,
        event_kind: 'funnel_step',
        page_variant: variantRef.current,
        event_name: stepKey,
        meta,
      });
    },
    [enabled, path]
  );

  return { trackInteraction, trackFunnelStep };
}
