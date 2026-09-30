import { useState } from 'react';
import type { CenturyBar } from '../../utils/indices';
import { niceTicks } from '../../utils/indices';

interface CenturyChartProps {
  bars: CenturyBar[];
  selected: number | null;
  onSelect: (century: number | null) => void;
}

/**
 * Inscriptions per century: one series, so one colour and no legend (the heading names it).
 * Each column is a button — hover or focus shows its value, a click lists its inscriptions.
 * Only the tallest column and the selected one carry a number; the table view has them all.
 */
export function CenturyChart({ bars, selected, onSelect }: CenturyChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(0, ...bars.map((b) => b.count));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] || 1;
  const peak = bars.find((b) => b.count === max)?.century;
  const shown = hover ?? selected;
  const shownBar = bars.find((b) => b.century === shown);

  return (
    <figure className="century-chart">
      <div className="century-chart__plot">
        <div className="century-chart__grid" aria-hidden="true">
          {ticks.map((t) => (
            <div key={t} className="century-chart__tick" style={{ bottom: `${(t / top) * 100}%` }}>
              <span>{t.toLocaleString()}</span>
            </div>
          ))}
        </div>
        <div className="century-chart__columns">
          {bars.map((bar) => {
            const isSelected = bar.century === selected;
            const labelled = bar.century === peak || isSelected;
            return (
              <button
                key={bar.century}
                type="button"
                className={`century-chart__slot ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                aria-label={`${bar.label} (${bar.span}): ${bar.count} ${bar.count === 1 ? 'inscription' : 'inscriptions'}`}
                disabled={bar.count === 0}
                onClick={() => onSelect(isSelected ? null : bar.century)}
                onMouseEnter={() => setHover(bar.century)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(bar.century)}
                onBlur={() => setHover(null)}
              >
                <span className="century-chart__bar" style={{ height: `${(bar.count / top) * 100}%` }}>
                  {labelled && bar.count > 0 && <span className="century-chart__value">{bar.count}</span>}
                </span>
              </button>
            );
          })}
        </div>
        {shownBar && (
          <div
            className="century-chart__tooltip"
            role="status"
            style={{ left: `${((bars.indexOf(shownBar) + 0.5) / bars.length) * 100}%` }}
          >
            <strong>{shownBar.label}</strong> ({shownBar.span})<br />
            {shownBar.count.toLocaleString()} {shownBar.count === 1 ? 'inscription' : 'inscriptions'}
          </div>
        )}
      </div>
      <div className="century-chart__axis" aria-hidden="true">
        {bars.map((bar) => <span key={bar.century}>{bar.century}</span>)}
      </div>
      <figcaption className="century-chart__caption">Century CE — 13 is 1201–1300</figcaption>
      <details className="century-chart__table">
        <summary>As a table</summary>
        <table>
          <thead><tr><th scope="col">Century</th><th scope="col">Years</th><th scope="col">Inscriptions</th></tr></thead>
          <tbody>
            {bars.map((bar) => (
              <tr key={bar.century}><td>{bar.label}</td><td>{bar.span}</td><td>{bar.count}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

export default CenturyChart;
