import { AIError, isValidModelId, type ProviderConfig, type StreamReq, type GenerateRequest } from './types';
import { openaiStream } from './providers/openai';
import { openrouterStream } from './providers/openrouter';
import { claudeStream } from './providers/claude';
import { geminiStream } from './providers/gemini';
import { getKey } from './keystore';

export * from './types';
export * from './keystore';

/** Sleep yang menghormati AbortSignal (untuk jeda antar-request & backoff retry). */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const t = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, ms);
    const onAbort = () => { clearTimeout(t); reject(new DOMException('Aborted', 'AbortError')); };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function callProvider(cfg: ProviderConfig, req: StreamReq): Promise<string> {
  switch (cfg.provider) {
    case 'openai':
      return openaiStream(cfg, req);
    case 'openrouter':
      return openrouterStream(cfg, req);
    case 'claude':
      return claudeStream(cfg, req);
    case 'gemini':
      return geminiStream(cfg, req);
    default:
      throw new AIError('bad_request', `Provider tidak dikenal: ${cfg.provider}`, cfg.provider);
  }
}

/**
 * Unified streaming generate over all BYOK providers. Returns the full text.
 * Retry otomatis khusus rate limit (429): error terjadi sebelum streaming dimulai,
 * jadi belum ada delta yang terkirim → aman tanpa duplikasi output.
 */
export async function generateStream(cfg: ProviderConfig, req: StreamReq): Promise<string> {
  if (!cfg.apiKey) throw new AIError('invalid_key', 'API key belum diatur', cfg.provider);
  const MAX_ATTEMPTS = 4;
  for (let attempt = 1; ; attempt++) {
    try {
      return await callProvider(cfg, req);
    } catch (e) {
      const retryable = e instanceof AIError && e.code === 'rate_limited';
      if (!retryable || attempt >= MAX_ATTEMPTS || req.signal?.aborted) throw e;
      const wait = Math.min(8000, 1000 * 2 ** (attempt - 1)) + ((attempt * 137) % 400); // 1s,2s,4s + jitter
      req.onRetry?.(attempt, wait);
      await sleep(wait, req.signal);
    }
  }
}

/** Non-streaming convenience wrapper. */
export async function generate(cfg: ProviderConfig, req: GenerateRequest): Promise<string> {
  return generateStream(cfg, req);
}

/** Build a ProviderConfig from the client keystore. */
export function configFor(provider: ProviderConfig['provider'], model?: string): ProviderConfig {
  // Hanya teruskan model yang valid; selain itu undefined agar provider memakai default-nya.
  const safe = isValidModelId(model) ? model!.trim() : undefined;
  return { provider, apiKey: getKey(provider) ?? '', model: safe };
}

/** Human-friendly message for an AI error. */
export function aiErrorMessage(e: unknown): string {
  if (e instanceof AIError) {
    switch (e.code) {
      case 'invalid_key':
        return 'API key tidak valid atau belum diatur. Periksa di menu Pengaturan.';
      case 'rate_limited':
        return 'Batas kecepatan/kuota provider tercapai (sering terjadi pada free-tier). Sudah dicoba ulang otomatis beberapa kali — tunggu sebentar lalu coba lagi, atau ganti model/provider di Pengaturan.';
      case 'quota_exceeded':
        return 'Kuota API provider habis.';
      case 'network':
        return 'Gagal terhubung ke provider AI. Periksa koneksi.';
      case 'bad_request':
        return 'Permintaan ditolak provider (model/parameter). ' + e.message;
      default:
        return 'Terjadi kesalahan pada provider AI. ' + e.message;
    }
  }
  if (e instanceof Error && e.name === 'AbortError') return 'Generasi dibatalkan.';
  return e instanceof Error ? e.message : 'Terjadi kesalahan tak terduga.';
}
