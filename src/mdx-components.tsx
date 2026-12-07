import { slugify } from 'lib/text';
import type { MDXComponents } from 'mdx/types';
import { isValidElement, type ReactNode } from 'react';

// Heading text including inline code and links, so ids match headingsOf's.
const text = (node: ReactNode): string =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : Array.isArray(node)
      ? node.map(text).join('')
      : isValidElement<{ children?: ReactNode }>(node)
        ? text(node.props.children)
        : '';

function Plain({ children }: { children: ReactNode }) {
  return <div className="mode-plain">{children}</div>;
}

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
  h2: ({ children }) => <h2 id={slugify(text(children).trim())}>{children}</h2>,
  // tabIndex lets keyboard users scroll wide code.
  pre: ({ children }) => (
    <pre tabIndex={0} translate="no">
      {children}
    </pre>
  ),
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
