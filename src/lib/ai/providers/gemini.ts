import { AIError, classifyStatus, type ProviderConfig, type StreamReq } from '../types';

export async function geminiStream(cfg: ProviderConfig, req: StreamReq): Promise<string> {
  const model = cfg.model || 'gemini-2.0-flash';
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent` +
    `?alt=sse&key=${encodeURIComponent(cfg.apiKey)}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: req.system ? { parts: [{ text: req.system }] } : undefined,
        contents: [{ role: 'user', parts: [{ text: req.prompt }] }],
        generationConfig: {
          temperature: req.temperature ?? 0.8,
          maxOutputTokens: req.maxTokens ?? 4096,
        },
      }),
      signal: req.signal,
    });
  } catch (e) {
    throw new AIError('network', (e as Error).message, 'gemini');
  }
  if (!res.ok || !res.body) {
    const msg = await res.text().catch(() => res.statusText);
    throw new AIError(classifyStatus(res.status), msg, 'gemini');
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
        const delta = json.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ?? '';
        if (delta) {
          full += delta;
          req.onDelta?.(delta);
        }
      } catch {
        /* ignore partial */
      }
    }
  }
  return full;
}
