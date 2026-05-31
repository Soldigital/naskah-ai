# 09 — API Documentation

Three integration surfaces: (A) the **client-side AI adapter** (BYOK), (B) **Supabase data contracts**,
(C) **Netlify Functions** (thin backend). TypeScript-style signatures.

---

## A. AI Provider Adapter (`lib/ai`)

Unified interface over Gemini / OpenAI / Claude / OpenRouter. Keys are **client-side only**.

### Types
```ts
type Provider = 'gemini' | 'openai' | 'claude' | 'openrouter';

interface ProviderConfig {
  provider: Provider;
  apiKey: string;          // from client keystore, never persisted server-side
  model?: string;          // default per provider
  baseUrl?: string;        // for openrouter / proxies
}

interface GenerateRequest {
  system?: string;
  prompt: string;
  messages?: { role: 'user' | 'assistant' | 'system'; content: string }[];
  temperature?: number;
  maxTokens?: number;
  json?: boolean;          // request structured JSON (outline/TOC)
  stream?: boolean;
  signal?: AbortSignal;
}

interface GenerateResponse {
  text: string;
  usage?: { inputTokens: number; outputTokens: number };
  raw?: unknown;
}
```

### Entry point
```ts
// lib/ai/index.ts
function generate(cfg: ProviderConfig, req: GenerateRequest): Promise<GenerateResponse>;
function generateStream(cfg: ProviderConfig, req: GenerateRequest):
  AsyncIterable<{ delta: string }>;
```

Each provider module (`providers/gemini.ts`, etc.) implements the same contract and maps to that provider's
REST API. Defaults:
| Provider | Default model (configurable) | Endpoint |
|----------|------------------------------|----------|
| gemini | `gemini-2.x` family | Google Generative Language API |
| openai | `gpt-4.x`/`gpt-4o`-class | `api.openai.com/v1/chat/completions` |
| claude | `claude-*` (Sonnet-class) | `api.anthropic.com/v1/messages` |
| openrouter | user-chosen | `openrouter.ai/api/v1/chat/completions` |

> Models are user-selectable; the table shows *families*, not pinned IDs.

### Errors
Normalized error shape `{ code, message, provider, retryable }`. Codes: `invalid_key`, `rate_limited`,
`quota_exceeded`, `network`, `bad_request`, `provider_error`. UI shows message + retry when `retryable`.

### Keystore (`lib/ai/keystore.ts`)
```ts
getKey(provider): string | null          // memory first, then decrypted localStorage
setKey(provider, key, opts?: {persist?: boolean; passphrase?: string}): void
removeKey(provider): void
testKey(provider, key): Promise<boolean>  // tiny call to validate
```

---

## B. Supabase data contracts (`lib/supabase/queries`)

All calls run as the authenticated user; RLS enforces ownership ([04](04-database-schema.md)).

### Documents (naskah)
```ts
createDocument(input: NaskahInput & { outputs: NaskahOutputs }): Promise<Document>
listDocuments(filter?: { type?: string; q?: string }): Promise<Document[]>
getDocument(id): Promise<Document>
updateDocument(id, patch): Promise<Document>
deleteDocument(id): Promise<void>
```

### Ebooks
```ts
createEbook(input: EbookInput): Promise<Ebook>
updateEbook(id, patch: Partial<Ebook>): Promise<Ebook>   // stage/status/outline/html
upsertChapter(ebookId, chapter): Promise<EbookChapter>
listChapters(ebookId): Promise<EbookChapter[]>
getEbook(id): Promise<Ebook & { chapters: EbookChapter[] }>
```

### Quota
```ts
checkAndIncrementQuota(): Promise<boolean>   // RPC -> check_and_increment_quota()
```

### Subscriptions / history / templates
```ts
getSubscription(): Promise<Subscription>
listHistory(filter?): Promise<History[]>
logHistory(entry): Promise<void>
listTemplates(category?): Promise<Template[]>
```

---

## C. Netlify Functions (thin backend)

Only what truly needs a server. Base path `/.netlify/functions/`.

### `POST /payment-webhook`
- Caller: Stripe / Midtrans / Xendit.
- Verifies signature → updates `subscriptions` (plan, status, period_end, credits) via Supabase service role.
- Returns `200` quickly; idempotent on event id.

### `POST /render-pdf`  *(Pro premium PDF — Phase 2)*
- Body: `{ html, pageSize: 'A4'|'A5', fontPairing }`.
- Validates user is Pro (Supabase JWT) → forwards to PDF microservice (`services/pdf`) → returns PDF (or a signed Storage URL).
- Auth: `Authorization: Bearer <supabase access token>`.

### `POST /no-key-generate`  *(credit/no-key mode — Scale)*
- Body: `{ provider, request }`.
- Validates user has credits → calls provider with **operator key** → decrements credits → returns completion.
- Never exposes the operator key to the client.

> MVP can ship with **zero** functions except `payment-webhook` (only when billing is added). The PDF and
> no-key functions arrive with their respective phases.

---

## D. Rate limiting & abuse
- Client-side: debounce generate, single in-flight request, AbortController on navigate.
- Server-side (functions): per-user/IP throttling on `no-key-generate` and `render-pdf`.
- DB: daily quota function (Free=3) is the source of truth for generation limits.

## E. Versioning & errors
- Functions return JSON `{ ok, data?, error? }` with proper HTTP codes.
- Adapter and queries throw normalized errors caught by a global toast/error boundary.
