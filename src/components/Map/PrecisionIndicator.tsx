import type { ReactNode } from 'react';
import type { CoordinatePrecision } from '../../types';
import { getPrecisionLabel, getPrecisionColor } from '../../utils/coordinates';
import { useLocalizedText } from '../../context/LanguageContext';
import './PrecisionIndicator.css';

interface PrecisionIndicatorProps {
  precision: CoordinatePrecision;
  compact?: boolean;
}

const icons: Record<CoordinatePrecision, ReactNode> = {
  exact: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  monument: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M3 21h18M9 21V8l3-5 3 5v13" />
    </svg>
  ),
  place: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  region: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
  none: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  ),
};

export function PrecisionIndicator({ precision, compact = false }: PrecisionIndicatorProps) {
  const getText = useLocalizedText();
  const color = getPrecisionColor(precision);
  const label = getPrecisionLabel(precision);

  return (
    <span
      className={`precision-indicator ${compact ? 'compact' : ''}`}
      style={{ color }}
      title={getText(label)}
    >
      {icons[precision]}
      {!compact && <span className="precision-label">{getText(label)}</span>}
    </span>
  );
}
