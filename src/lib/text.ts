/** The first sentence of a paragraph: a period followed by a space ends it. */
export function firstSentence(text: string): string {
  const end = text.search(/\.\s/);
  return end === -1 ? text : text.slice(0, end + 1);
}

/** A URL fragment for a heading: lower case, accents dropped, words joined by "-". */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** The "## " headings of a markdown source, skipping fenced code. */
export function headingsOf(source: string): { id: string; title: string }[] {
  let inFence = false;
  return source.split('\n').flatMap(line => {
    if (line.startsWith('```')) inFence = !inFence;
    const match = !inFence && /^## (.+)$/.exec(line.trim());
    return match ? [{ id: slugify(match[1]), title: match[1].trim() }] : [];
  });
}
