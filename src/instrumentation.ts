/**
 * Background Node runtime hooks.
 * - Long-term Day 45 & Day 60 email recovery scheduler remains intentionally paused
 *   so Track 1 ends cleanly on Email 5 (Day 14).
 * - Live Social Reach sync runs once shortly after boot and every 6 hours to keep
 *   YouTube, TikTok, Instagram (once linked to Meta), and cross-site reach numbers fresh.
 * - Meta CAPI failed-event retry sweep runs every 15 minutes so transient Graph API
 *   blips never drop conversion signals.
 */
const GLOBAL_SOCIAL_TIMER_KEY = '__slc_social_sync_timer__';
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const g = globalThis as Record<string, unknown>;
  if (g[GLOBAL_SOCIAL_TIMER_KEY]) return;
  g[GLOBAL_SOCIAL_TIMER_KEY] = true;

  const runSync = async () => {
    try {
      const { syncAllSocialChannels } = await import('@/lib/socialSync');
      await syncAllSocialChannels();
    } catch {
      // Non-fatal; retains last verified social counts
    }
  };

  const runCapiSweep = async () => {
    try {
      const { runCapiRetrySweep } = await import('@/lib/recoveryRunner');
      await runCapiRetrySweep();
    } catch {
      // Non-fatal; next sweep will pick up due retries
    }
  };

  setTimeout(() => {
    void runSync();
    void runCapiSweep();

    const syncInterval = setInterval(() => {
      void runSync();
    }, SIX_HOURS_MS);
    if (typeof syncInterval.unref === 'function') {
      syncInterval.unref();
    }

    const capiInterval = setInterval(() => {
      void runCapiSweep();
    }, FIFTEEN_MINUTES_MS);
    if (typeof capiInterval.unref === 'function') {
      capiInterval.unref();
    }
  }, 20_000);
}
