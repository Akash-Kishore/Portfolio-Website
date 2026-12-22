import type { CSSProperties } from 'react';
import type { Project } from '@/lib/content';

/** Horizontal bars with every value written out, so nothing depends on colour or hover. */
export function Chart({ chart }: { chart: NonNullable<Project['chart']> }) {
  const groups = [...new Set(chart.bars.map((b) => b.group ?? ''))];
  return (
    <figure className="chart">
      <figcaption><strong>{chart.title}</strong><span>{chart.note}</span></figcaption>
      {groups.map((g) => (
        <div key={g} className="chart-group">
          {g && <p>{g}</p>}
          {chart.bars.filter((b) => (b.group ?? '') === g).map((b) => (
            <div key={b.label} className="chart-row">
              <span>{b.label}</span>
              <span className="chart-track"><i className={b.tone} style={{ '--w': b.value / chart.max } as CSSProperties} /></span>
              <b>{b.value}{chart.unit}</b>
            </div>
          ))}
        </div>
      ))}
    </figure>
  );
}
