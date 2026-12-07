import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { personalInfo } from './data';

export const ogSize = { width: 1200, height: 630 };

let avatar: Promise<string | null> | undefined;

// Read once per process; the image renderer can't fetch a relative URL.
export function avatarDataUrl(): Promise<string | null> {
  const path = personalInfo.shareAvatarUrl;
  if (!path) return Promise.resolve(null);
  const type = path.endsWith('.png') ? 'image/png' : 'image/jpeg';
  avatar ??= readFile(join(process.cwd(), 'public', path))
    .then(file => `data:${type};base64,${file.toString('base64')}`)
    .catch(error => {
      avatar = undefined; // retry on the next render
      throw error;
    });
  return avatar;
}

export function shareAvatarAbsoluteUrl(siteUrl: string) {
  return personalInfo.shareAvatarUrl
    ? `${siteUrl}${personalInfo.shareAvatarUrl}`
    : undefined;
}

export function OgAvatar({ src, size }: { src: string | null; size: number }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only
    <img
      src={src}
      width={size}
      height={size}
      alt=""
      style={{ borderRadius: size }}
    />
  ) : (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: '#3b5bfd',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.round(size * 0.36),
        fontWeight: 800,
        color: '#ffffff',
      }}
    >
      ZA
    </div>
  );
}
