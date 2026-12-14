/** The first sentence of a paragraph: a period followed by a space ends it. */
export function firstSentence(text: string): string {
  const end = text.search(/\.\s/);
  return end === -1 ? text : text.slice(0, end + 1);
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function plainInline(markdown: string): string {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__|\*|_|~~)(.+?)\1/g, '$2')
    .trim();
}

/** "## " headings outside code fences; ids match the MDX h2 component's. */
export function headingsOf(source: string): { id: string; title: string }[] {
  let fence: string | null = null;
  return source.split('\n').flatMap(raw => {
    const line = raw.trim();
    const marker = /^(```|~~~)/.exec(line)?.[1];
    if (marker && (!fence || fence === marker)) {
      fence = fence ? null : marker;
      return [];
    }
    const match = !fence && /^## (.+)$/.exec(line);
    if (!match) return [];
    const title = plainInline(match[1]);
    return [{ id: slugify(title), title }];
  });
}
