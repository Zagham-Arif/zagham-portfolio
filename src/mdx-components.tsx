import { slugify } from 'lib/text';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';

// Components available inside src/content/writing/**/*.mdx. Typography comes
// from `.prose` in globals.css; these only add ids and the reading-mode blocks.

const text = (node: ReactNode): string =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : Array.isArray(node)
      ? node.map(text).join('')
      : '';

/** Shown in Plain English mode (the default). */
function Plain({ children }: { children: ReactNode }) {
  return <div className="mode-plain">{children}</div>;
}

/** Shown in Engineering mode. */
function Tech({ children }: { children: ReactNode }) {
  return <div className="mode-tech">{children}</div>;
}

function Lesson({ label, children }: { label: string; children: ReactNode }) {
  return (
    <aside className="lesson card">
      <span className="mono">{label}</span>
      {children}
    </aside>
  );
}

const components = {
  h2: ({ children }) => <h2 id={slugify(text(children))}>{children}</h2>,
  a: ({ href = '', children }) =>
    href.startsWith('http') ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ) : (
      <a href={href}>{children}</a>
    ),
  Plain,
  Tech,
  Lesson,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
