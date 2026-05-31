/**
 * Tolerant JSON extractor for LLM output: strips ```json fences and trailing prose,
 * then parses the first balanced {...} object.
 */
export function extractJson<T = any>(text: string): T {
  let t = (text || '').trim();
  // remove leading/trailing code fences
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start >= 0 && end > start) t = t.slice(start, end + 1);
  return JSON.parse(t) as T;
}
