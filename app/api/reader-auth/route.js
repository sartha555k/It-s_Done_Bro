import { NextResponse } from 'next/server';
import {
  authenticateReader, endReaderSession, readerSessionCookie, readerSessionLifetime,
  ReaderAuthError, readReaderSession, registerReader, startReaderSession,
} from '../../../lib/reader-auth.mjs';

export const runtime = 'nodejs';
const headers = { 'Cache-Control': 'no-store' };
const maxBodyBytes = 4096;
const requestsPerMinute = 30;
let windowEnds = 0;
let attempts = 0;

const reply = (body, status = 200) => NextResponse.json(body, { status, headers });
const sessionToken = request => request.cookies.get(readerSessionCookie)?.value;

function requestOrigin(request) {
  const source = request.headers.get('origin');
  if (!source || !URL.canParse(source)) return null;
  const origin = new URL(source);
  if (origin.host !== request.headers.get('host')) return null;
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
  return origin.protocol === 'https:' || (loopback && origin.protocol === 'http:') ? origin : null;
}

function setSessionCookie(response, origin, token, maxAge) {
  response.cookies.set(readerSessionCookie, token, {
    httpOnly: true, secure: origin.protocol === 'https:', sameSite: 'lax', path: '/', maxAge,
  });
  return response;
}

async function readAction(request) {
  if (!request.headers.get('content-type')?.startsWith('application/json') || !request.body) {
    throw new ReaderAuthError('Send an account action as JSON.', 415);
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        throw new ReaderAuthError('The account request is too large.', 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof SyntaxError) throw new ReaderAuthError('The account request is invalid.', 400);
    throw error;
  } finally {
    reader.releaseLock();
  }
}

function checkRequestBudget() {
  const now = Date.now();
  if (now >= windowEnds) {
    windowEnds = now + 60_000;
    attempts = 0;
  }
  if (attempts >= requestsPerMinute) {
    throw new ReaderAuthError('Too many sign-in attempts. Try again in a minute.', 429);
  }
  attempts++;
}

export async function GET(request) {
  return reply({ username: await readReaderSession(sessionToken(request)) });
}

export async function POST(request) {
  const origin = requestOrigin(request);
  if (!origin) return reply({ error: 'Open the journal directly to manage your account.' }, 403);
  try {
    const input = await readAction(request);
    if (input?.action === 'signout') {
      await endReaderSession(sessionToken(request));
      return setSessionCookie(reply({ username: null }), origin, '', 0);
    }
    if (input?.action !== 'signup' && input?.action !== 'signin') {
      return reply({ error: 'Choose sign-in or sign-up.' }, 400);
    }

    checkRequestBudget();
    const createAccount = input.action === 'signup';
    const perform = createAccount ? registerReader : authenticateReader;
    const username = await perform(input.username, input.password);
    const token = await startReaderSession(username);
    await endReaderSession(sessionToken(request));
    return setSessionCookie(reply({ username }, createAccount ? 201 : 200), origin, token, readerSessionLifetime);
  } catch (error) {
    if (error instanceof ReaderAuthError) return reply({ error: error.message }, error.status);
    console.error('Could not complete reader account action', error);
    return reply({ error: 'The journal could not complete your request. Try again.' }, 500);
  }
}
