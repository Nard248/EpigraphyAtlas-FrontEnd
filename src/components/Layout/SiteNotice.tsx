import { Link } from 'react-router-dom';
import { api } from '../../api';
import contributorData from '../../content/contributors.json';
import './SiteNotice.css';

const { contributors } = contributorData;

/**
 * One line on every page: the licence for the texts and data, the separate rights in the
 * images, and where to read about (and download) the data. It replaces what the old footer
 * carried, without bringing the footer back. Below it, the contributions: who gave records to
 * the atlas (src/content/contributors.json).
 */
export function SiteNotice() {
  return (
    <footer className="site-notice">
      <p>
        Texts and data:{' '}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a>.{' '}
        Images: rights remain with the photographers and publications credited with each image.
      </p>
      <p className="site-notice-links">
        <Link to="/about/data">About the data</Link>
        <Link to="/about/data-model">Data model</Link>
        <a href={api.getTeiCorpusUrl()}>Download the corpus (TEI)</a>
      </p>
      {contributors.map((c) => (
        <p key={c.name} className="site-notice-credit">
          <img src={c.logo} alt="" width={28} height={28} loading="lazy" />
          <span>
            Contributions: {c.short} by{' '}
            <a href={c.href} target="_blank" rel="noopener noreferrer">{c.name}</a>
            {' '}— {c.people.join(', ')}.{' '}
            <Link to="/about#contributors">More</Link>
          </span>
        </p>
      ))}
    </footer>
  );
}

export default SiteNotice;
