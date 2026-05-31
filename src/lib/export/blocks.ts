export type BlockType = 'h1' | 'h2' | 'h3' | 'p' | 'ul' | 'ol';
export interface Block { type: BlockType; text: string }

/** Strip inline markdown markers to plain text (bold/italic/code). */
export function stripInline(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

/** Parse a Markdown string into a flat list of blocks for DOCX/PDF builders. */
export function parseMarkdownBlocks(md: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of (md || '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^#\s+(.*)$/))) blocks.push({ type: 'h1', text: stripInline(m[1]) });
    else if ((m = line.match(/^##\s+(.*)$/))) blocks.push({ type: 'h2', text: stripInline(m[1]) });
    else if ((m = line.match(/^#{3,6}\s+(.*)$/))) blocks.push({ type: 'h3', text: stripInline(m[1]) });
    else if ((m = line.match(/^[-*]\s+(.*)$/))) blocks.push({ type: 'ul', text: stripInline(m[1]) });
    else if ((m = line.match(/^\d+\.\s+(.*)$/))) blocks.push({ type: 'ol', text: stripInline(m[1]) });
    else blocks.push({ type: 'p', text: stripInline(line) });
  }
  return blocks;
}
