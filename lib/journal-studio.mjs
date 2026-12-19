import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { stories, topics } from '../stories.mjs';
import { createRecord, dataDir, findReaderUsername, readRecord } from './reader-auth.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');
const adminId = username => hash(username.toLowerCase());
const directory = name => join(dataDir, name);
const adminFile = name => join(directory('admins'), adminId(name) + '.json');
const draftFile = name => join(directory('drafts'), adminId(name) + '.json');
const inviteFile = code => join(directory('admin-invitations'), hash(code) + '.json');
const inviteLifetime = 48 * 60 * 60 * 1000;
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const maxStoryLength = 30_000;

export async function isJournalAdmin(username) {
  return Boolean(username && await readRecord(adminFile(username)));
}

export async function createAdminInvite(target) {
  const username = await findReaderUsername(target);
  if (!username) throw new StudioInputError('Ask the recipient to create a reader account first.');
  if (await isJournalAdmin(username)) throw new StudioInputError('That reader already has admin access.');
  const code = randomBytes(24).toString('hex');
  await createRecord(directory('admin-invitations'), inviteFile(code), { username, expiresAt: Date.now() + inviteLifetime });
  return code;
}

export async function redeemAdminInvite(username, submittedCode) {
  const code = typeof submittedCode === 'string' ? submittedCode.trim() : '';
  const invitation = /^[a-f0-9]{48}$/.test(code) ? await readRecord(inviteFile(code)) : null;
  if (!invitation || invitation.username !== username || invitation.expiresAt <= Date.now()) {
    throw new StudioInputError('This invitation is invalid or has expired for your account.');
  }
  try {
    await createRecord(directory('admins'), adminFile(username), { username, grantedAt: new Date().toISOString() });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new StudioInputError('That invitation has already been used.');
  }
  await rm(inviteFile(code), { force: true });
}

export class StudioInputError extends Error {}

function formFields(form) {
  const read = name => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  const title = read('title');
  const description = read('description');
  const topic = read('topic');
  const body = read('body');
  if (title.length > 120 || description.length > 240 || body.length > maxStoryLength || !topics.includes(topic)) {
    throw new StudioInputError('Check the field lengths and choose a valid topic.');
  }
  return { title, description, topic, body };
}

export async function readStudioDraft(username) {
  return await readRecord(draftFile(username)) ?? { title: '', description: '', topic: topics[0], body: '' };
}

export async function saveStudioDraft(username, form) {
  const draft = formFields(form);
  const dir = directory('drafts');
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const temporary = join(dir, '.' + randomBytes(16).toString('hex') + '.tmp');
  try {
    await writeFile(temporary, JSON.stringify(draft), { mode: 0o600, flag: 'wx' });
    await rename(temporary, draftFile(username));
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function publishStudioStory(username, form) {
  const { title, description, topic, body } = formFields(form);
  if (!title || !description || !body) throw new StudioInputError('Complete the title, summary, and story before publishing.');
  const submission = form.get('submission');
  if (typeof submission !== 'string' || !/^[a-f0-9-]{36}$/.test(submission)) {
    throw new StudioInputError('Reload the writing desk and try again.');
  }
  const titleSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 72).replace(/^-|-$/g, '');
  const slug = (titleSlug || 'story') + '-' + hash(adminId(username) + ':' + submission).slice(0, 14);
  const cover = stories.find(story => story.topic === topic) ?? stories[0];
  const story = {
    slug, title, description, topic, author: username, date: new Date().toISOString(),
    minutes: Math.max(1, Math.ceil(body.split(/\s+/).length / 220)),
    image: cover.image, alt: cover.alt,
    body: [['', ...body.split(/\n\s*\n/)]],
  };
  const file = join(directory('stories'), slug + '.json');
  try {
    await createRecord(directory('stories'), file, story);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  return slug;
}

export async function listJournalStories() {
  let files;
  try {
    files = await readdir(directory('stories'));
  } catch (error) {
    if (error.code === 'ENOENT') return stories;
    throw error;
  }
  const records = await Promise.all(files.filter(file => file.endsWith('.json') && validSlug.test(file.slice(0, -5)))
    .map(file => readRecord(join(directory('stories'), file))));
  return [...records.filter(Boolean), ...stories].sort((a, b) => b.date.localeCompare(a.date));
}
