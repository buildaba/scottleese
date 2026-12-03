const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const STARTUP_DELAY_MS = 90 * 1000;

declare global {
  var __slcRecoverySchedulerStarted: boolean | undefined;
}

/**
 * Built-in lightweight Node scheduler for Day 45 & Day 60 abandoned-lead recovery
 * so scottleese-web runs long-term follow-ups automatically on Railway with zero external cron SaaS.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  if (process.env.NODE_ENV !== 'production') return;
  if (!process.env.RESEND_API_KEY?.trim()) return;
  if (globalThis.__slcRecoverySchedulerStarted) return;

  globalThis.__slcRecoverySchedulerStarted = true;

  const tick = async () => {
    try {
      const { runLongTermLeadRecovery } = await import('@/lib/recoveryRunner');
      const res = await runLongTermLeadRecovery();
      if (res.sentCount > 0) {
        console.log(`[recovery-scheduler] Sent ${res.sentCount} long-term recovery email(s).`);
      }
    } catch (err) {
      console.error(
        '[recovery-scheduler] Recovery tick failed:',
        err instanceof Error ? err.message : err
      );
    }
  };

  const initialTimer = setTimeout(() => {
    void tick();
    const interval = setInterval(() => {
      void tick();
    }, SIX_HOURS_MS);
    if (typeof interval.unref === 'function') interval.unref();
  }, STARTUP_DELAY_MS);

  if (typeof initialTimer.unref === 'function') initialTimer.unref();
}
