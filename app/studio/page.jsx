import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import SiteFrame from '../../components/site-frame.jsx';
import { Icon } from '../../components/journal-ui.jsx';
import { AcceptInvite, AdminInviteForm, StudioEditor } from '../../components/studio-forms.jsx';
import { journalMetadata } from '../../lib/metadata.mjs';
import { isJournalAdmin, maxStoryLength, readStudioDraft } from '../../lib/journal-studio.mjs';
import { readerSessionCookie, readReaderSession } from '../../lib/reader-auth.mjs';

export const metadata = journalMetadata({ title: 'Writing desk', path: '/studio/', privatePage: true });

export default async function StudioPage() {
  const session = (await cookies()).get(readerSessionCookie);
  const username = await readReaderSession(session?.value);
  const admin = await isJournalAdmin(username);
  const draft = admin ? await readStudioDraft(username) : null;
  return (
    <SiteFrame>
      <main id="main" className="frame info-page">
        <div className="reading-column mx-auto max-w-[680px]">
          <h1>{admin ? 'Writing desk' : 'Writer access'}<span>.</span></h1>
          {admin ? (
            <>
              <p className="standfirst">Save a private draft or publish a story to the journal.</p>
              <AdminInviteForm />
              <StudioEditor draft={draft} submission={randomUUID()} maxStoryLength={maxStoryLength} />
            </>
          ) : (
            <>
              <p className="standfirst">The writing desk is available to invited admins.</p>
              {username ? <AcceptInvite /> : <a className="button primary" href="/#sign-in">Sign in <Icon name="arrow" /></a>}
              <a className="button quiet" href="/#stories"><Icon name="back" /> Back to stories</a>
            </>
          )}
        </div>
      </main>
    </SiteFrame>
  );
}
