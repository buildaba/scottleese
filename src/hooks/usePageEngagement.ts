'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  isSuppressedAnalyticsPath,
  sendFirstPartyEngagement,
} from '@/lib/firstPartyAnalytics';

export interface UsePageEngagementOptions {
  path: string;
  variant?: string | null;
}

const CHECKPOINT_MS = 12_000;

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
 * Ported from Build ABA: tracks active visible dwell time, max scroll depth,
 * per-section visible seconds (`[data-track-section="<id>"]`), CTA clicks,
 * and step-by-step funnel progression on high-intent pages.
 */
export function usePageEngagement({ path, variant }: UsePageEngagementOptions) {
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
    if (typeof window === 'undefined' || isSuppressedAnalyticsPath(path)) return;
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
  }, [path, snapshotMetrics]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (isSuppressedAnalyticsPath(path)) return;

    activeMsRef.current = 0;
    lastActiveTickRef.current = document.visibilityState === 'visible' ? Date.now() : null;
    maxScrollPctRef.current = computeScrollPct();
    sectionMsRef.current = new Map();
    visibleSectionsRef.current = new Map();
    lastFlushedKeyRef.current = '';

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
        { threshold: [0.3] }
      );
      attachSections();
    }

    const rescanTimer = window.setTimeout(attachSections, 1_500);
    const checkpointTimer = window.setTimeout(flushSummary, CHECKPOINT_MS);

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
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearTimeout(rescanTimer);
      window.clearTimeout(checkpointTimer);
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      io?.disconnect();
      pauseTimers(Date.now());
      flushSummary();
    };
  }, [path, flushSummary, pauseTimers]);

  const trackInteraction = useCallback(
    (eventName: string, opts?: { targetId?: string; sectionId?: string }) => {
      if (isSuppressedAnalyticsPath(path)) return;
      sendFirstPartyEngagement({
        path,
        event_kind: 'interaction',
        page_variant: variantRef.current,
        event_name: eventName,
        target_id: opts?.targetId ?? null,
        section_id: opts?.sectionId ?? null,
      });
    },
    [path]
  );

  const trackFunnelStep = useCallback(
    (stepKey: string, meta?: Record<string, string | number | boolean | null>) => {
      if (isSuppressedAnalyticsPath(path)) return;
      sendFirstPartyEngagement({
        path,
        event_kind: 'funnel_step',
        page_variant: variantRef.current,
        event_name: stepKey,
        meta,
      });
    },
    [path]
  );

  return { trackInteraction, trackFunnelStep };
}
