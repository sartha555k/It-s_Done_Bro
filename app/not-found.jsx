import SiteFrame from '../components/site-frame.jsx';
import { Icon } from '../components/journal-ui.jsx';

export default function NotFound() {
  return (
    <SiteFrame>
      <main id="main" className="frame info-page"><div className="reading-column mx-auto max-w-[680px]"><h1>Story not found<span>.</span></h1><p className="standfirst">This page may have moved. The journal has the latest stories.</p><a className="button primary" href="/">Back to the journal <Icon name="arrow" /></a></div></main>
    </SiteFrame>
  );
}
