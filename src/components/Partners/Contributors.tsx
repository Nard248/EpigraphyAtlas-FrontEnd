import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import contributorData from '../../content/contributors.json';
import './Contributors.css';

const { contributors } = contributorData;

/**
 * The groups and volunteers who contributed records to the atlas (src/content/contributors.json),
 * shown on the About page; the footer of every page links here (/about#contributors).
 */
export function Contributors() {
  const ref = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();

  // a link from the footer lands here: the router does not scroll to a #fragment by itself
  useEffect(() => {
    if (hash === '#contributors') ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  return (
    <div id="contributors" ref={ref} className="contributors">
      <h3 className="contributors-title">Contributors</h3>
      {contributors.map((c) => (
        <div key={c.name} className="contributor-card">
          <a href={c.href} target="_blank" rel="noopener noreferrer" className="contributor-logo">
            <img src={c.logo} alt={`${c.name} logo`} width={96} height={96} loading="lazy" />
          </a>
          <div className="contributor-body">
            <p className="contributor-kind">{c.kind}</p>
            <a href={c.href} target="_blank" rel="noopener noreferrer" className="contributor-name">{c.name}</a>
            <p className="contributor-people">{c.people.join(' · ')}</p>
            <p className="contributor-what">Contributed {c.contribution}.</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Contributors;
