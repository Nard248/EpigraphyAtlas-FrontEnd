import { Link } from 'react-router-dom';
import { api } from '../../api';
import './SiteNotice.css';

/**
 * One line on every page: the licence for the texts and data, the separate rights in the
 * images, and where to read about (and download) the data. It replaces what the old footer
 * carried, without bringing the footer back.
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
    </footer>
  );
}

export default SiteNotice;
