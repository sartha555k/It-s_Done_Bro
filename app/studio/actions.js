'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readerSessionCookie, readReaderSession } from '../../lib/reader-auth.mjs';
import { createAdminInvite, isJournalAdmin, publishStudioStory, redeemAdminInvite, saveStudioDraft, StudioInputError } from '../../lib/journal-studio.mjs';

async function signedInReader() {
  const session = (await cookies()).get(readerSessionCookie);
  return readReaderSession(session?.value);
}

async function studioAdmin() {
  const username = await signedInReader();
  if (!await isJournalAdmin(username)) throw new StudioInputError('Sign in with an invited admin account.');
  return username;
}

function actionError(error) {
  if (error instanceof StudioInputError) return { error: error.message };
  console.error('Writing desk action failed', error);
  return { error: 'The writing desk could not save your changes. Try again.' };
}

export async function acceptAdminInvite(_previous, form) {
  try {
    const username = await signedInReader();
    if (!username) throw new StudioInputError('Sign in before accepting your invitation.');
    await redeemAdminInvite(username, form.get('code'));
  } catch (error) {
    return actionError(error);
  }
  redirect('/studio/');
}

export async function issueAdminInvite(_previous, form) {
  try {
    await studioAdmin();
    const code = await createAdminInvite(form.get('username'));
    return { code };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateStudioStory(_previous, form) {
  let slug;
  try {
    const username = await studioAdmin();
    if (form.get('intent') === 'draft') {
      await saveStudioDraft(username, form);
      return { message: 'Draft saved.' };
    }
    if (form.get('intent') !== 'publish') throw new StudioInputError('Choose Save draft or Publish story.');
    slug = await publishStudioStory(username, form);
  } catch (error) {
    return actionError(error);
  }
  redirect('/stories/' + slug + '/');
}
