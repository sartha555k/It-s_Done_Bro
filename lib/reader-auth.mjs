import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { link, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { usernamePattern } from './journal.mjs';

const deriveKey = promisify(scrypt);
const validName = new RegExp(`^(?:${usernamePattern})$`, 'u');
const validToken = /^[a-f0-9]{64}$/;
export const dataDir = resolve(process.env.JOURNAL_DATA_DIR || '.journal-data');
const hash = value => createHash('sha256').update(value).digest('hex');
const accountFile = username => join(dataDir, 'readers', hash(username.toLowerCase()) + '.json');
const sessionFile = token => join(dataDir, 'sessions', hash(token) + '.json');
const passwordOptions = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 };
const dummySalt = randomBytes(16).toString('hex');
const dummyDigest = Buffer.alloc(64);
const maxActivePasswordChecks = 2;
let activePasswordChecks = 0;

export const readerSessionCookie = 'journal-reader-session';
export const readerSessionLifetime = 60 * 60 * 24 * 7;

export class ReaderAuthError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function readRecord(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export async function createRecord(directory, file, record) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = join(directory, `.${randomBytes(16).toString('hex')}.tmp`);
  try {
    await writeFile(temporary, JSON.stringify(record), { mode: 0o600, flag: 'wx' });
    // Publish the complete record atomically without replacing an existing one.
    await link(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function findReaderUsername(value) {
  const name = typeof value === 'string' ? value.trim().normalize('NFC') : '';
  if (name.length > 128 || !validName.test(name)) return null;
  return (await readRecord(accountFile(name)))?.username ?? null;
}

function credentials(username, password) {
  const name = typeof username === 'string' ? username.trim().normalize('NFC') : '';
  if (name.length > 128 || !validName.test(name)) {
    throw new ReaderAuthError('Use a username with 3–24 letters.', 400);
  }
  if (typeof password !== 'string' || [...password].length < 15 || [...password].length > 128) {
    throw new ReaderAuthError('Use a password with 15–128 characters.', 400);
  }
  return { name, password };
}

async function passwordDigest(password, salt) {
  if (activePasswordChecks >= maxActivePasswordChecks) {
    throw new ReaderAuthError('Too many account requests. Try again in a moment.', 429);
  }
  activePasswordChecks++;
  try {
    return await deriveKey(password, salt, 64, passwordOptions);
  } finally {
    activePasswordChecks--;
  }
}

export async function registerReader(username, password) {
  const { name } = credentials(username, password);
  const salt = randomBytes(16).toString('hex');
  const digest = await passwordDigest(password, salt);
  try {
    await createRecord(join(dataDir, 'readers'), accountFile(name), {
      username: name, salt, passwordDigest: digest.toString('hex'),
    });
  } catch (error) {
    if (error.code === 'EEXIST') throw new ReaderAuthError('That username is already taken.', 409);
    throw error;
  }
  return name;
}

export async function authenticateReader(username, password) {
  const { name } = credentials(username, password);
  const account = await readRecord(accountFile(name));
  const digest = await passwordDigest(password, account?.salt ?? dummySalt);
  const expected = account ? Buffer.from(account.passwordDigest, 'hex') : dummyDigest;
  if (!timingSafeEqual(digest, expected) || !account) {
    throw new ReaderAuthError('That username or password is incorrect.', 401);
  }
  return account.username;
}

export async function startReaderSession(username) {
  const token = randomBytes(32).toString('hex');
  await createRecord(join(dataDir, 'sessions'), sessionFile(token), {
    username, expiresAt: Date.now() + readerSessionLifetime * 1000,
  });
  return token;
}

export async function readReaderSession(token) {
  if (typeof token !== 'string' || !validToken.test(token)) return null;
  const session = await readRecord(sessionFile(token));
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    await endReaderSession(token);
    return null;
  }
  return session.username;
}

export async function endReaderSession(token) {
  if (typeof token === 'string' && validToken.test(token)) await rm(sessionFile(token), { force: true });
}
