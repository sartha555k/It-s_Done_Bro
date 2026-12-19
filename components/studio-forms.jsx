'use client';

import { useActionState, useState } from 'react';
import { acceptAdminInvite, issueAdminInvite, updateStudioStory } from '../app/studio/actions.js';
import { topics } from '../stories.mjs';
import { Icon } from './journal-ui.jsx';

function Feedback({ state }) {
  if (state.error) return <p className="notice" role="alert">{state.error}</p>;
  if (state.message) return <p className="notice" role="status">{state.message}</p>;
  return null;
}

export function AcceptInvite() {
  const [state, action, pending] = useActionState(acceptAdminInvite, {});
  return (
    <form className="stack" action={action}>
      <label htmlFor="invite-code">Admin invitation code</label>
      <input id="invite-code" name="code" autoComplete="off" maxLength={48} required />
      <Feedback state={state} />
      <button className="button primary" disabled={pending}>Accept invitation <Icon name="arrow" /></button>
    </form>
  );
}

export function AdminInviteForm() {
  const [state, action, pending] = useActionState(issueAdminInvite, {});
  return (
    <details className="invite-panel">
      <summary>Invite an admin</summary>
      <form className="stack mt-3" action={action}>
        <label htmlFor="invite-reader">Existing reader username</label>
        <input id="invite-reader" name="username" required autoComplete="off" />
        <button className="button quiet" disabled={pending}>Create invitation</button>
        <Feedback state={state} />
        {state.code && <label>One-time code, valid for 48 hours<input value={state.code} readOnly onFocus={event => event.target.select()} /></label>}
      </form>
    </details>
  );
}

export function StudioEditor({ draft, submission, maxStoryLength }) {
  const [state, action, pending] = useActionState(updateStudioStory, {});
  const [fields, setFields] = useState(draft);
  const change = event => {
    const { name, value } = event.target;
    setFields(previous => ({ ...previous, [name]: value }));
  };
  return (
    <form className="stack" action={action}>
      <input type="hidden" name="submission" value={submission} />
      <label htmlFor="draft-title">Title</label>
      <input id="draft-title" name="title" value={fields.title} onChange={change} maxLength={120} required />
      <label htmlFor="draft-deck">Summary</label>
      <input id="draft-deck" name="description" value={fields.description} onChange={change} maxLength={240} required />
      <label htmlFor="draft-topic">Topic</label>
      <select id="draft-topic" name="topic" value={fields.topic} onChange={change}>
        {topics.map(topic => <option key={topic}>{topic}</option>)}
      </select>
      <label htmlFor="draft-body">Story</label>
      <textarea id="draft-body" name="body" rows={10} value={fields.body} onChange={change} maxLength={maxStoryLength} required placeholder="Use a blank line between paragraphs." />
      <Feedback state={state} />
      <div className="editor-actions mt-3 flex flex-wrap gap-2">
        <button className="button quiet" name="intent" value="draft" formNoValidate disabled={pending}>Save draft</button>
        <button className="button primary" name="intent" value="publish" disabled={pending}>Publish story <Icon name="arrow" /></button>
      </div>
    </form>
  );
}
