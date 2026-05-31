export type Provider = 'gemini' | 'openai' | 'claude' | 'openrouter';

export const PROVIDERS: { id: Provider; label: string; defaultModel: string; keyHint: string }[] = [
  { id: 'gemini', label: 'Google Gemini', defaultModel: 'gemini-2.0-flash', keyHint: 'AIza...' },
  { id: 'openai', label: 'OpenAI', defaultModel: 'gpt-4o-mini', keyHint: 'sk-...' },
  { id: 'claude', label: 'Anthropic Claude', defaultModel: 'claude-3-5-sonnet-latest', keyHint: 'sk-ant-...' },
  { id: 'openrouter', label: 'OpenRouter', defaultModel: 'openai/gpt-4o-mini', keyHint: 'sk-or-...' },
];

export interface ProviderConfig {
  provider: Provider;
  apiKey: string;
  model?: string;
}

/** Model id valid: huruf/angka . _ - / : — tanpa '@' atau spasi (mencegah email ke-autofill jadi model). */
export function isValidModelId(s?: string): boolean {
  return !!s && /^[A-Za-z0-9._/:-]+$/.test(s.trim());
}

export interface GenerateRequest {
  system?: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface GenerateResponse {
  text: string;
}

export type AIErrorCode =
  | 'invalid_key'
  | 'rate_limited'
  | 'quota_exceeded'
  | 'network'
  | 'bad_request'
  | 'provider_error';

export class AIError extends Error {
  code: AIErrorCode;
  provider: Provider;
  retryable: boolean;
  constructor(code: AIErrorCode, message: string, provider: Provider) {
    super(message);
    this.code = code;
    this.provider = provider;
    this.retryable = code === 'rate_limited' || code === 'network';
  }
}

export function classifyStatus(status: number): AIErrorCode {
  if (status === 401 || status === 403) return 'invalid_key';
  if (status === 429) return 'rate_limited';
  if (status === 400 || status === 404) return 'bad_request';
  return 'provider_error';
}

/** Streaming chunk handler — each delta is appended to the output. */
export type StreamReq = GenerateRequest & {
  onDelta?: (delta: string) => void;
  /** Dipanggil sebelum menunggu retry karena rate limit (429). */
  onRetry?: (attempt: number, waitMs: number) => void;
};
