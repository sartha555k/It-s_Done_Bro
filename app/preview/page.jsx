import SiteFrame from '../../components/site-frame.jsx';
import { Icon } from '../../components/journal-ui.jsx';
import { journalMetadata } from '../../lib/metadata.mjs';
import Discussion from '../../components/discussion.jsx';

export const metadata = journalMetadata({ title: 'Local story preview', path: '/preview/', privatePage: true });

export default function PreviewPage() {
  return (
    <SiteFrame>
      <main id="main" className="frame article-page">
        <a className="text-link back-link" href="/#stories"><Icon name="back" /> All stories</a>
        <div id="preview-story"></div>
        <div id="preview-discussion" hidden><Discussion /></div>
      </main>
    </SiteFrame>
  );
}
