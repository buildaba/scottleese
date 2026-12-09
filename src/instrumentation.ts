/**
 * Background Node runtime hooks.
 * - Long-term Day 45 & Day 60 email recovery scheduler remains intentionally paused
 *   so Track 1 ends cleanly on Email 5 (Day 14).
 * - Live Social Reach sync runs once shortly after boot and every 6 hours to keep
 *   YouTube, TikTok, Instagram (once linked to Meta), and cross-site reach numbers fresh.
 */
const GLOBAL_SOCIAL_TIMER_KEY = '__slc_social_sync_timer__';
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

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

  setTimeout(() => {
    void runSync();
    const interval = setInterval(() => {
      void runSync();
    }, SIX_HOURS_MS);
    if (typeof interval.unref === 'function') {
      interval.unref();
    }
  }, 20_000);
}
