import type Browser from 'webextension-polyfill';

const CACHE_KEY = 'tabo_state_v1';

let browserPromise: Promise<typeof Browser | null> | null = null;

function isExtensionContext(): boolean {
  try {
    const g = globalThis as {
      chrome?: { runtime?: { id?: string } };
      browser?: { runtime?: { id?: string } };
    };
    return Boolean(g.chrome?.runtime?.id || g.browser?.runtime?.id);
  } catch {
    return false;
  }
}

async function getBrowser(): Promise<typeof Browser | null> {
  if (!isExtensionContext()) return null;
  if (!browserPromise) {
    browserPromise = import('webextension-polyfill')
      .then((mod) => mod.default)
      .catch(() => null);
  }
  return browserPromise;
}

export function loadCachedStateSync<T>(): T | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveCachedStateSync<T>(state: T): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export async function loadExtensionState<T>(): Promise<T | null> {
  const browser = await getBrowser();
  if (!browser?.storage?.local) {
    return loadCachedStateSync<T>();
  }
  try {
    const result = await browser.storage.local.get(CACHE_KEY);
    if (result && result[CACHE_KEY]) {
      return result[CACHE_KEY] as T;
    }
  } catch {
    // Fall back to localStorage when running outside extension context
  }
  return loadCachedStateSync<T>();
}

let saveTimer: number | null = null;
export function persistExtensionState<T>(state: T): void {
  saveCachedStateSync(state);
  if (!isExtensionContext()) return;
  if (saveTimer !== null) {
    window.clearTimeout(saveTimer);
  }
  saveTimer = window.setTimeout(async () => {
    const browser = await getBrowser();
    browser?.storage?.local?.set({ [CACHE_KEY]: state }).catch(() => {
      // Ignore transient storage errors
    });
  }, 150);
}

export async function getOptionalExtensionBookmarks(): Promise<{ title: string; url: string }[]> {
  try {
    const browser = await getBrowser();
    if (browser?.bookmarks?.getRecent) {
      const nodes = await browser.bookmarks.getRecent(16);
      return nodes.filter((n) => n.url).map((n) => ({ title: n.title || n.url!, url: n.url! }));
    }
  } catch {
    // Permission not granted or running in plain browser tab
  }
  return [];
}

export async function getOptionalTopSites(): Promise<{ title: string; url: string }[]> {
  try {
    const browser = await getBrowser();
    if (browser?.topSites?.get) {
      const sites = await browser.topSites.get();
      return sites.slice(0, 10).map((s) => ({ title: s.title || s.url, url: s.url }));
    }
  } catch {
    // Permission not granted or running in plain browser tab
  }
  return [];
}

export function sendTimerMessage(
  type: 'TABO_SET_TIMER' | 'TABO_CLEAR_TIMER',
  payload?: { endTime: number; phaseLabel: string }
): void {
  if (!isExtensionContext()) return;
  getBrowser()
    .then((browser) => {
      if (browser?.runtime?.sendMessage) {
        browser.runtime.sendMessage({ type, ...payload }).catch(() => {});
      }
    })
    .catch(() => {
      // Running outside extension runtime
    });
}
