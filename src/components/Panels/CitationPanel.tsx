import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiInscriptionDetail } from '../../api';
import { api } from '../../api';
import { useLocalizedText } from '../../context/LanguageContext';
import { inscriptionUrl } from '../../utils/permalink';
import { citationWithAccessDate, longDate } from '../../utils/citation';
import './CitationPanel.css';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function CopyButton({ text, label, copiedLabel }: { text: string; label: string; copiedLabel: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onClick = useCallback(async () => {
    setState((await copyText(text)) ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  }, [text]);
  return (
    <button type="button" className="citation-button" onClick={onClick} aria-live="polite">
      {state === 'copied' ? copiedLabel : state === 'failed' ? 'Select and copy' : label}
    </button>
  );
}

/**
 * How to cite and reuse a record: the suggested citation, its permanent address, the TEI
 * file, the licence (texts and images separately), and when the record was last revised.
 */
export function CitationPanel({ inscription }: { inscription: ApiInscriptionDetail }) {
  const getText = useLocalizedText();
  const permalink = inscription.permalink || inscriptionUrl(inscription.xml_id);
  const citation = citationWithAccessDate(
    inscription.citation || `Artsakh Epigraphy Atlas, ${inscription.xml_id}. ${permalink}`,
    new Date(),
  );
  const revised = longDate(inscription.updated_at);
  const licence = inscription.licence;

  return (
    <section className="citation-panel" aria-labelledby="cite-heading">
      <h3 id="cite-heading" className="citation-heading">
        {getText({ en: 'Cite this record', hy: 'Հղում' })}
      </h3>

      <p className="citation-text">{citation}</p>
      <div className="citation-actions">
        <CopyButton text={citation} label={getText({ en: 'Copy citation', hy: 'Պատճենել հղումը' })} copiedLabel={getText({ en: 'Copied', hy: 'Պատճենված է' })} />
        <CopyButton text={permalink} label={getText({ en: 'Copy link', hy: 'Պատճենել հասցեն' })} copiedLabel={getText({ en: 'Copied', hy: 'Պատճենված է' })} />
        {/* the permanent address, the one a scholar would copy and cite; the API URL is the fallback */}
        <a className="citation-button" href={inscription.tei_url || api.getInscriptionTeiUrl(inscription.xml_id)} download={`${inscription.xml_id}.xml`}>
          {getText({ en: 'Download TEI XML', hy: 'Ներբեռնել TEI XML' })}
        </a>
      </div>

      <dl className="citation-meta">
        <dt>{getText({ en: 'Permanent link', hy: 'Մշտական հասցե' })}</dt>
        <dd><a href={permalink}>{permalink.replace(/^https?:\/\//, '')}</a></dd>

        <dt>{getText({ en: 'Identifier', hy: 'Նույնացուցիչ' })}</dt>
        <dd>
          <code>{inscription.xml_id}</code>
          {inscription.former_identifiers && inscription.former_identifiers.length > 0 && (
            <span className="citation-muted"> ({getText({ en: 'formerly', hy: 'նախկինում' })} {inscription.former_identifiers.join(', ')})</span>
          )}
        </dd>

        {revised && (
          <>
            <dt>{getText({ en: 'Last revised', hy: 'Վերջին խմբագրում' })}</dt>
            <dd><time dateTime={inscription.updated_at}>{revised}</time></dd>
          </>
        )}

        {inscription.source_detail && (
          <>
            <dt>{getText({ en: 'Source', hy: 'Աղբյուր' })}</dt>
            <dd>
              {inscription.source_detail.name}
              {inscription.source_record_id && <span className="citation-muted"> · {inscription.source_record_id}</span>}
            </dd>
          </>
        )}

        <dt>{getText({ en: 'Licence', hy: 'Արտոնագիր' })}</dt>
        <dd>
          {getText({ en: 'Texts and data:', hy: 'Տեքստեր և տվյալներ՝' })}{' '}
          {licence ? <a href={licence.url} rel="license">{licence.name}</a> : 'CC BY-NC-SA 4.0'}.{' '}
          <span className="citation-muted">
            {licence?.images ?? 'Images are not covered by this licence: rights remain with the photographers and publications credited with each image.'}
          </span>
        </dd>
      </dl>
    </section>
  );
}

export default CitationPanel;
