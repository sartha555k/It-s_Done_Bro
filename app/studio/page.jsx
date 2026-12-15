import SiteFrame from '../../components/site-frame.jsx';
import { Icon } from '../../components/journal-ui.jsx';
import { journalMetadata } from '../../lib/metadata.mjs';
import { topics } from '../../stories.mjs';

export const metadata = journalMetadata({ title: 'Writer access', path: '/studio/', privatePage: true });

export default function StudioPage() {
  return (
    <SiteFrame>
      <main id="main" className="frame info-page">
        <div className="reading-column mx-auto max-w-[680px]">
          <p id="studio-message" className="notice" role="status" hidden></p>
          <section id="studio-locked">
            <h1>Writer access<span>.</span></h1>
            <p className="standfirst">Open an invitation from one of our editors to access the writing desk.</p>
            <a className="button quiet" href="/#stories"><Icon name="back" /> Back to stories</a>
          </section>
          <section id="studio-editor" hidden>
            <h1>Writing desk<span>.</span></h1>
            <p className="notice">Frontend preview. Drafts, invitations, and published previews live in this browser.</p>
            <div className="invite-panel" id="invite-panel" hidden>
              <h2>Invite a writer</h2>
              <button className="button quiet" id="create-invite" type="button">Create invite link <Icon name="diagonal" /></button>
              <label id="invite-output" hidden>One-time preview link<input id="invite-link" readOnly /></label>
            </div>
            <form className="stack" id="editor-form">
              <label htmlFor="draft-title">Title</label><input id="draft-title" name="title" required maxLength="120" />
              <label htmlFor="draft-deck">Summary</label><input id="draft-deck" name="description" required maxLength="240" />
              <label htmlFor="draft-topic">Topic</label><select id="draft-topic" name="topic">{topics.map(topic => <option key={topic}>{topic}</option>)}</select>
              <label htmlFor="draft-body">Story</label><textarea id="draft-body" name="body" rows="9" required placeholder="Use a blank line between paragraphs."></textarea>
              <div className="editor-actions mt-3 flex flex-wrap gap-2"><button className="button quiet" type="button" id="save-draft">Save draft</button><button className="button primary" type="submit">Publish local preview <Icon name="arrow" /></button></div>
            </form>
          </section>
        </div>
      </main>
    </SiteFrame>
  );
}
