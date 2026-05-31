import { AIError, classifyStatus, type ProviderConfig, type StreamReq } from '../types';
import { readSSE } from './openai';

export async function openrouterStream(cfg: ProviderConfig, req: StreamReq): Promise<string> {
  const messages = [];
  if (req.system) messages.push({ role: 'system', content: req.system });
  messages.push({ role: 'user', content: req.prompt });

  let res: Response;
  try {
    res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
        'HTTP-Referer': location.origin,
        'X-Title': 'Naskah AI',
      },
      body: JSON.stringify({
        model: cfg.model || 'openai/gpt-4o-mini',
        messages,
        temperature: req.temperature ?? 0.8,
        max_tokens: req.maxTokens ?? 4096,
        stream: true,
      }),
      signal: req.signal,
    });
  } catch (e) {
    throw new AIError('network', (e as Error).message, 'openrouter');
  }
  if (!res.ok || !res.body) {
    const msg = await res.text().catch(() => res.statusText);
    throw new AIError(classifyStatus(res.status), msg, 'openrouter');
  }
  return readSSE(res.body, (json) => json.choices?.[0]?.delta?.content ?? '', req.onDelta);
}
