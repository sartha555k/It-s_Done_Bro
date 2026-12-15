import SiteFrame from '../../components/site-frame.jsx';
import { Icon } from '../../components/journal-ui.jsx';
import { journalMetadata } from '../../lib/metadata.mjs';
import { siteName } from '../../stories.mjs';
import { intro } from '../../lib/journal.mjs';

export const metadata = journalMetadata({ title: 'About', path: '/about/' });

export default function AboutPage() {
  return (
    <SiteFrame active="about">
      <main id="main" className="frame info-page">
        <div className="reading-column mx-auto max-w-[680px]">
          <h1>About {siteName}<span aria-hidden="true">.</span></h1>
          <p className="standfirst">{intro}</p>
          <h2>For readers</h2>
          <p>Every story is open to read. Pick a username when you want to leave a comment or react to something that stayed with you.</p>
          <h2>For writers</h2>
          <p>{siteName} is written by its editors and invited contributors. If an editor sends you an invitation, open the link to get to the writing desk.</p>
          <a className="button primary" href="/#stories">Explore the journal <Icon name="arrow" /></a>
        </div>
      </main>
    </SiteFrame>
  );
}
