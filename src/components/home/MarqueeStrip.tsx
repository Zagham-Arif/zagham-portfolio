'use client';

import { TechIcon } from 'components/shell/TechIcon';
import { Pause, Play } from 'lucide-react';
import { useState } from 'react';

export interface MarqueeSkill {
  id: string;
  label: string;
  slug: string | null;
}

// It loops forever, so it needs a pause button (motion over 5 s must be stoppable).
export function MarqueeStrip({
  skills,
  labels,
}: {
  skills: MarqueeSkill[];
  labels: { pause: string; play: string };
}) {
  const [paused, setPaused] = useState(false);
  const row = (copy: number) =>
    skills.map(s => (
      <span key={`${copy}-${s.id}`} className="marquee__chip" translate="no">
        <TechIcon slug={s.slug} />
        {s.label}
      </span>
    ));

  return (
    <div className="marquee" data-paused={paused}>
      <div className="marquee__viewport" aria-hidden="true">
        <div className="marquee__track">
          {row(0)}
          {row(1)}
        </div>
      </div>
      <button
        type="button"
        className="icon-btn marquee__toggle"
        aria-label={paused ? labels.play : labels.pause}
        onClick={() => setPaused(p => !p)}
      >
        {paused ? (
          <Play className="size-3.5" aria-hidden="true" />
        ) : (
          <Pause className="size-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
