import { useState, useEffect, useRef } from 'react';
import { api } from '../../../api/client';
import type { ApiMonumentListItem, ApiPlaceListItem } from '../../../api/types';
import { buildPlaceUrn } from './placeUrn';
import './PlacePickerDialog.css';

interface PlacePickerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onPick: (ref: string, displayLabel: string) => void;
}

type Mode = 'registered' | 'external';

interface SearchResult {
  kind: 'monument' | 'place';
  xml_id: string;
  name_en: string;
  name_hy: string;
  subtitle: string;
}

function toResult(
  m: ApiMonumentListItem | ApiPlaceListItem,
  kind: 'monument' | 'place'
): SearchResult {
  const subtitle =
    kind === 'monument'
      ? (m as ApiMonumentListItem).monument_type_en || ''
      : (m as ApiPlaceListItem).place_type_name || '';
  return {
    kind,
    xml_id: m.xml_id,
    name_en: m.name_en,
    name_hy: m.name_hy,
    subtitle,
  };
}

export function PlacePickerDialog({ isOpen, onClose, onPick }: PlacePickerDialogProps) {
  const [mode, setMode] = useState<Mode>('registered');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [externalName, setExternalName] = useState('');
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setExternalName('');
      setMode('registered');
    }
  }, [isOpen]);

  useEffect(() => {
    clearTimeout(searchTimer.current);
    if (mode !== 'registered') return;
    const q = query.trim();
    if (!q) { setResults([]); return; }

    searchTimer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const [mons, plcs] = await Promise.all([
          api.getMonuments({ search: q }),
          api.request<{ results: ApiPlaceListItem[] }>(`/places/?search=${encodeURIComponent(q)}`),
        ]);
        const combined: SearchResult[] = [
          ...mons.results.slice(0, 10).map((m) => toResult(m, 'monument')),
          ...plcs.results.slice(0, 10).map((p) => toResult(p, 'place')),
        ];
        setResults(combined);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(searchTimer.current);
  }, [query, mode]);

  if (!isOpen) return null;

  const handlePickRegistered = (r: SearchResult) => {
    const urn = buildPlaceUrn(r.xml_id);
    onPick(urn, `${r.name_en} (${r.xml_id})`);
    onClose();
  };

  const handlePickExternal = () => {
    const cleaned = externalName.trim().replace(/\s+/g, '_');
    if (!cleaned) return;
    const ref = cleaned.startsWith('pl_ext_') ? `#${cleaned}` : `#pl_ext_${cleaned}`;
    onPick(ref, `External: ${ref}`);
    onClose();
  };

  return (
    <div className="place-picker-backdrop" onClick={onClose}>
      <div className="place-picker-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="place-picker-header">
          <h3>Insert Place Reference</h3>
          <button className="place-picker-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="place-picker-tabs">
          <button
            className={`place-picker-tab${mode === 'registered' ? ' active' : ''}`}
            onClick={() => setMode('registered')}
          >
            Registered (Monument / Place)
          </button>
          <button
            className={`place-picker-tab${mode === 'external' ? ' active' : ''}`}
            onClick={() => setMode('external')}
          >
            External reference
          </button>
        </div>

        {mode === 'registered' ? (
          <div className="place-picker-body">
            <input
              autoFocus
              className="place-picker-input"
              type="text"
              placeholder="Search monuments and places by name…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="place-picker-results">
              {loading && <div className="place-picker-hint">Searching…</div>}
              {!loading && query && results.length === 0 && (
                <div className="place-picker-hint">No matches — try the External tab for unregistered places.</div>
              )}
              {results.map((r) => (
                <button
                  key={`${r.kind}:${r.xml_id}`}
                  className={`place-picker-result place-picker-result-${r.kind}`}
                  onClick={() => handlePickRegistered(r)}
                >
                  <span className="place-picker-result-badge">{r.kind === 'monument' ? 'MON' : 'PLC'}</span>
                  <span className="place-picker-result-name">
                    <strong>{r.name_en}</strong>
                    {r.name_hy ? <span className="place-picker-result-hy"> · {r.name_hy}</span> : null}
                  </span>
                  <span className="place-picker-result-meta">
                    {r.subtitle ? `${r.subtitle} · ` : ''}{r.xml_id}
                  </span>
                  <span className="place-picker-result-urn">{buildPlaceUrn(r.xml_id)}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="place-picker-body">
            <div className="place-picker-warning">
              External references are placeholders for places not yet in the registry.
              They must be added to <code>&lt;listPlace&gt;</code> later for the reference to resolve.
            </div>
            <label className="place-picker-label">Identifier (without <code>#pl_ext_</code> prefix):</label>
            <input
              autoFocus
              className="place-picker-input"
              type="text"
              placeholder="e.g. Hadrut or AnonymousVillage"
              value={externalName}
              onChange={(e) => setExternalName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handlePickExternal(); }}
            />
            <div className="place-picker-hint">
              Final reference: <code>{externalName.trim() ? `#pl_ext_${externalName.trim().replace(/\s+/g, '_')}` : '#pl_ext_…'}</code>
            </div>
            <div className="place-picker-actions">
              <button className="place-picker-btn-primary" onClick={handlePickExternal} disabled={!externalName.trim()}>
                Insert external reference
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
