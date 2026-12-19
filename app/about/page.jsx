import SiteFrame from '../../components/site-frame.jsx';
import JournalAbout from '../../components/journal-about.jsx';
import { journalMetadata } from '../../lib/metadata.mjs';

export const metadata = journalMetadata({ title: 'About', path: '/about/' });

export default function AboutPage() {
  return (
    <SiteFrame active="about">
      <main id="main" className="frame info-page">
        <JournalAbout />
      </main>
    </SiteFrame>
  );
}
