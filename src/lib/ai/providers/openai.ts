import { AIError, classifyStatus, type ProviderConfig, type StreamReq } from '../types';

export async function openaiStream(cfg: ProviderConfig, req: StreamReq): Promise<string> {
  const messages = [];
  if (req.system) messages.push({ role: 'system', content: req.system });
  messages.push({ role: 'user', content: req.prompt });

  let res: Response;
  try {
    res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model || 'gpt-4o-mini',
        messages,
        temperature: req.temperature ?? 0.8,
        max_tokens: req.maxTokens ?? 4096,
        stream: true,
      }),
      signal: req.signal,
    });
  } catch (e) {
    throw new AIError('network', (e as Error).message, 'openai');
  }
  if (!res.ok || !res.body) {
    const msg = await res.text().catch(() => res.statusText);
    throw new AIError(classifyStatus(res.status), msg, 'openai');
  }
  return readSSE(res.body, (json) => json.choices?.[0]?.delta?.content ?? '', req.onDelta);
}

/** Generic OpenAI-compatible SSE reader (also used by OpenRouter). */
export async function readSSE(
  body: ReadableStream<Uint8Array>,
  pick: (json: any) => string,
  onDelta?: (d: string) => void,
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const data = trimmed.slice(5).trim();
      if (data === '[DONE]') continue;
      try {
        const json = JSON.parse(data);
        const delta = pick(json);
        if (delta) {
          full += delta;
          onDelta?.(delta);
        }
      } catch {
        /* partial line; ignore */
      }
    }
  }
  return full;
}
