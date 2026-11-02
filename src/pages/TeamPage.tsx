import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Container, PageHeader } from '../components/Layout';
import { useDocumentHead } from '../hooks/useDocumentHead';
import teamData from '../content/team.json';
import '../styles/components/about.css';
import './TeamPage.css';

interface Member {
  id: string;
  name: string;
  credential?: string;
  photo: string;
  bio: string;
  link?: { text: string; href: string };
}

const members: Member[] = teamData.members;

/** The biography as written, with the address it mentions (if any) made a link. */
function Bio({ bio, link }: Pick<Member, 'bio' | 'link'>) {
  if (!link || !bio.includes(link.text)) return <p className="team-bio">{bio}</p>;
  const [before, after] = bio.split(link.text);
  return (
    <p className="team-bio">
      {before}
      <a href={link.href} target="_blank" rel="noopener noreferrer">{link.text}</a>
      {after}
    </p>
  );
}

export function TeamPage() {
  const { hash } = useLocation();
  useDocumentHead({
    title: 'Research team',
    description: 'The people behind the Artsakh Epigraphy Atlas: its epigraphers, digital humanists, data managers, engineers and students.',
    canonicalPath: '/about/team',
  });

  // a name on the About page lands on that person: the router does not scroll to a #fragment by itself
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  return (
    <div className="team-page">
      <PageHeader
        title="Research Team"
        subtitle="The people who document, encode and publish the inscriptions of the Atlas"
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'About', to: '/about' },
          { label: 'Research Team' },
        ]}
      />
      <Container>
        <div className="about-content team-list">
          {members.map((m) => (
            <article key={m.id} id={m.id} className="team-member">
              <img
                className="team-photo"
                src={m.photo}
                alt={`Portrait of ${m.name}`}
                width={400}
                height={500}
                loading="lazy"
              />
              <div>
                <h2 className="team-name">{m.credential ? `${m.name}, ${m.credential}` : m.name}</h2>
                <Bio bio={m.bio} link={m.link} />
              </div>
            </article>
          ))}
        </div>
      </Container>
    </div>
  );
}

export default TeamPage;
