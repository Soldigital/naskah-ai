import type { Provider } from './types';

/**
 * Client-side BYOK key storage.
 * Keys live in memory by default; persisted to localStorage only if the user opts in.
 * Keys are NEVER sent to our backend. See docs/17-security-checklist.md.
 *
 * NOTE: localStorage persistence is plaintext for the MVP. A passphrase-encrypted
 * (WebCrypto AES-GCM) mode is planned — see the security checklist.
 */

const LS_PREFIX = 'naskah.byok.';
const memory = new Map<Provider, string>();

export function getKey(provider: Provider): string | null {
  if (memory.has(provider)) return memory.get(provider)!;
  try {
    const v = localStorage.getItem(LS_PREFIX + provider);
    if (v) {
      memory.set(provider, v);
      return v;
    }
  } catch {
    /* localStorage unavailable */
  }
  return null;
}

export function setKey(provider: Provider, key: string, persist: boolean): void {
  const trimmed = key.trim();
  memory.set(provider, trimmed);
  try {
    if (persist) localStorage.setItem(LS_PREFIX + provider, trimmed);
    else localStorage.removeItem(LS_PREFIX + provider);
  } catch {
    /* ignore */
  }
}

export function removeKey(provider: Provider): void {
  memory.delete(provider);
  try {
    localStorage.removeItem(LS_PREFIX + provider);
  } catch {
    /* ignore */
  }
}

export function hasKey(provider: Provider): boolean {
  return !!getKey(provider);
}

export function isPersisted(provider: Provider): boolean {
  try {
    return !!localStorage.getItem(LS_PREFIX + provider);
  } catch {
    return false;
  }
}

export function forgetAll(): void {
  memory.clear();
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(LS_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}
