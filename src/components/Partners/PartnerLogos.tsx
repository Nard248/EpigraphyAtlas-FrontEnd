import './PartnerLogos.css';

interface Partner {
  name: string;
  src: string;
  href: string;
  /** When the logo image is an emblem only, show the name beside it. */
  emblem?: boolean;
  labelTop?: string;
  labelMain?: string;
}

/** The project's affiliated organizations, shown as a centered logo row. */
const PARTNERS: Partner[] = [
  {
    name: 'American University of Armenia',
    src: '/images/partners/aua.png',
    href: 'https://aua.am',
  },
  {
    name: 'École Polytechnique Fédérale de Lausanne',
    src: '/images/partners/epfl.png',
    href: 'https://www.epfl.ch',
  },
  {
    name: 'Institute of Archaeology and Ethnography, NAS RA',
    src: '/images/partners/iae-emblem.png',
    href: 'https://iae.am/en',
    emblem: true,
    labelTop: 'ՀՀ ԳԱԱ ՀԱԷ',
    labelMain: 'Institute of Archaeology & Ethnography',
  },
];

export function PartnerLogos() {
  return (
    <div className="about-partners">
      {PARTNERS.map((partner) => (
        <a
          key={partner.name}
          className={`about-partner${partner.emblem ? ' about-partner--emblem' : ''}`}
          href={partner.href}
          target="_blank"
          rel="noopener noreferrer"
          title={partner.name}
        >
          <img
            className={partner.emblem ? 'about-partner-emblem' : 'about-partner-img'}
            src={partner.src}
            alt={partner.name}
            loading="lazy"
          />
          {partner.emblem && (
            <span className="about-partner-label">
              {partner.labelTop && <span className="about-partner-label-top">{partner.labelTop}</span>}
              <span className="about-partner-label-main">{partner.labelMain}</span>
            </span>
          )}
        </a>
      ))}
    </div>
  );
}

export default PartnerLogos;
