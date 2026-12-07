import { CountUp } from 'components/hero/CountUp';
import { ModeText } from 'components/shell/ModeText';
import { createElement, type ReactNode } from 'react';
import { DIAGRAMS } from './diagrams';
import type { ExplorerItem } from './WorkExplorer';

export interface CaseStudyPanelLabels {
  problem: string;
  did: string;
  changed: string;
  pendingNote: string;
}

// Shared by the home work explorer and the post pages.
export function CaseStudyPanel({
  item,
  labels,
  header,
  footer,
}: {
  item: Pick<
    ExplorerItem,
    'id' | 'problem' | 'did' | 'changed' | 'diagram' | 'kpis'
  >;
  labels: CaseStudyPanelLabels;
  header?: ReactNode;
  footer?: ReactNode;
}) {
  const story = [
    [labels.problem, item.problem],
    [labels.did, item.did],
    [labels.changed, item.changed],
  ] as const;

  return (
    <>
      <div className="px-[clamp(16px,4vw,30px)] pt-7">
        {header}
        <div className="story">
          {story.map(([label, text]) => (
            <div key={label}>
              <span className="mono">{label}</span>
              <ModeText plain={text.plain} tech={text.tech} />
            </div>
          ))}
        </div>
      </div>
      <div className="cs-art">
        {createElement(DIAGRAMS[item.id], { l: item.diagram })}
      </div>
      <dl className={`kpis ${footer ? '' : 'pb-6'}`}>
        {item.kpis.map(kpi => (
          <div key={kpi.label} className="kpi">
            <dt>{kpi.label}</dt>
            <dd>
              {/^\d+$/.test(kpi.value) ? (
                <CountUp value={Number(kpi.value)} />
              ) : (
                kpi.value
              )}
              {kpi.pending && <sup aria-hidden="true">*</sup>}
            </dd>
          </div>
        ))}
      </dl>
      {footer}
      {item.kpis.some(k => k.pending) && (
        <p className="mono text-faint px-[clamp(16px,4vw,30px)] pb-5">
          * {labels.pendingNote}
        </p>
      )}
    </>
  );
}
