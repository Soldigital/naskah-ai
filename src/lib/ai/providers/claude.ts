import { AIError, classifyStatus, type ProviderConfig, type StreamReq } from '../types';

export async function claudeStream(cfg: ProviderConfig, req: StreamReq): Promise<string> {
  let res: Response;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': cfg.apiKey,
        'anthropic-version': '2023-06-01',
        // Required for browser (BYOK) usage:
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: cfg.model || 'claude-3-5-sonnet-latest',
        max_tokens: req.maxTokens ?? 4096,
        temperature: req.temperature ?? 0.8,
        system: req.system,
        messages: [{ role: 'user', content: req.prompt }],
        stream: true,
      }),
      signal: req.signal,
    });
  } catch (e) {
    throw new AIError('network', (e as Error).message, 'claude');
  }
  if (!res.ok || !res.body) {
    const msg = await res.text().catch(() => res.statusText);
    throw new AIError(classifyStatus(res.status), msg, 'claude');
  }

  const reader = res.body.getReader();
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
      try {
        const json = JSON.parse(data);
        if (json.type === 'content_block_delta' && json.delta?.text) {
          full += json.delta.text;
          req.onDelta?.(json.delta.text);
        }
      } catch {
        /* ignore partial */
      }
    }
  }
  return full;
}
