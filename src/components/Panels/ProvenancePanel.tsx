import type { ApiInscriptionDetail } from '../../api';
import { useLocalizedText } from '../../context/LanguageContext';
import { longDate } from '../../utils/citation';
import { describeBasis } from '../../utils/editionBasis';
import './ProvenancePanel.css';

/** The badge that says what a reading rests on; also used in lists. */
export function BasisBadge({ basis, className = '' }: { basis: string | undefined; className?: string }) {
  const { label, tone } = describeBasis(basis as never);
  return <span className={`basis-badge basis-${tone} ${className}`.trim()}>{label}</span>;
}

function imageSummary(images: ApiInscriptionDetail['images']): string[] {
  return images.map((img) => {
    const kind = img.kind_label || (img.is_drawing ? 'Drawing' : 'Photograph');
    const credit = [img.photographer, img.date_taken].filter(Boolean).join(', ');
    return credit ? `${kind} — ${credit}` : kind;
  });
}

/**
 * How this record was made: what the reading rests on, where it came from, who supplied the
 * images and when the record was last touched.
 */
export function ProvenancePanel({ inscription }: { inscription: ApiInscriptionDetail }) {
  const getText = useLocalizedText();
  const { note } = describeBasis(inscription.edition_basis as never);
  const source = inscription.source_detail;
  const citations = inscription.bibliography_citations ?? [];
  const images = imageSummary(inscription.images ?? []);

  return (
    <section className="provenance-panel" aria-labelledby="provenance-heading">
      <h3 id="provenance-heading" className="provenance-heading">
        {getText({ en: 'How this record was made', hy: 'Գրառման աղբյուրը' })}
      </h3>

      <p className="provenance-basis">
        <BasisBadge basis={inscription.edition_basis} />
        <span className="provenance-note">{note}</span>
      </p>

      <dl className="provenance-meta">
        {source && (
          <>
            <dt>{getText({ en: 'Recorded by', hy: 'Գրառող' })}</dt>
            <dd>
              {source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.name}</a> : source.name}
              {inscription.source_record_id && <span className="provenance-muted"> · {inscription.source_record_id}</span>}
              {source.description && <div className="provenance-muted">{source.description}</div>}
            </dd>
          </>
        )}

        {citations.length > 0 && (
          <>
            <dt>{getText({ en: 'Published in', hy: 'Հրապարակված է' })}</dt>
            <dd>
              {citations.slice(0, 2).map((c) => {
                const b = c.bibliography_detail;
                const page = (c.cited_page || '').replace(/^[\s,;]+/, '');
                return (
                  <div key={c.id}>
                    {[b?.author, b?.title].filter(Boolean).join('. ')}
                    {b?.date_published ? ` (${b.date_published})` : ''}
                    {page ? `, ${page}` : ''}
                  </div>
                );
              })}
              {citations.length > 2 && (
                <div className="provenance-muted">
                  {getText({ en: `and ${citations.length - 2} more, listed below`, hy: `և ևս ${citations.length - 2}` })}
                </div>
              )}
            </dd>
          </>
        )}

        {images.length > 0 && (
          <>
            <dt>{getText({ en: 'Images', hy: 'Պատկերներ' })}</dt>
            <dd>{images.map((line, i) => <div key={i}>{line}</div>)}</dd>
          </>
        )}

        <dt>{getText({ en: 'Record', hy: 'Գրառում' })}</dt>
        <dd className="provenance-muted">
          {getText({ en: 'created', hy: 'ստեղծված' })} {longDate(inscription.created_at)}
          {' · '}
          {getText({ en: 'last revised', hy: 'վերջին խմբագրում' })}{' '}
          <time dateTime={inscription.updated_at}>{longDate(inscription.updated_at)}</time>
        </dd>
      </dl>
    </section>
  );
}

export default ProvenancePanel;
