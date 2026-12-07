import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const ogSize = { width: 1200, height: 630 };

// The headshot as a data URL, since share images render at build time with no
// server to fetch /images/avatar.jpg from.
export async function avatarDataUrl() {
  const file = await readFile(join(process.cwd(), 'public/images/avatar.jpg'));
  return `data:image/jpeg;base64,${file.toString('base64')}`;
}
