const RELOAD_KEY = 'ckstats:lastErrorReload';
const RELOAD_COOLDOWN_MS = 5 * 60 * 1000;

// Interrupted page streams, failed fetches (each browser words these
// differently) and script chunks that a new build has replaced.
const transientError =
  /connection closed|failed to fetch|networkerror|network error|load failed|error in input stream|chunkloaderror|loading (css )?chunk/i;

/**
 * Decides whether to reload the page automatically after an error, and records
 * the reload so that a persistent error can't cause a reload loop.
 * @param {Error} error - The error caught by the error boundary
 * @param {() => Storage} getStorage - Returns the storage for the last reload time; may throw if blocked
 * @param {number} [now] - The current time in milliseconds
 * @returns {boolean} True if the caller should reload the page
 */
export function claimErrorReload(
  error: Error,
  getStorage: () => Pick<Storage, 'getItem' | 'setItem'>,
  now: number = Date.now()
): boolean {
  if (!transientError.test(`${error?.name} ${error?.message}`)) return false;

  try {
    const storage = getStorage();
    const lastReload = Number(storage.getItem(RELOAD_KEY) ?? 0);
    if (now - lastReload < RELOAD_COOLDOWN_MS) return false;
    storage.setItem(RELOAD_KEY, String(now));
    return true;
  } catch {
    // Without storage there is no loop guard, so leave it to the Retry button
    return false;
  }
}
