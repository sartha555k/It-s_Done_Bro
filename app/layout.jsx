import './globals.css';
import { cookies } from 'next/headers';
import { journalEntryScript } from '../lib/journal-entry.mjs';
import { metadataBase } from '../lib/metadata.mjs';
import { readerSessionCookie, readReaderSession } from '../lib/reader-auth.mjs';
import { listJournalStories } from '../lib/journal-studio.mjs';

export const metadata = { metadataBase, icons: { icon: '/favicon.svg' } };

export default async function RootLayout({ children }) {
  const cookie = (await cookies()).get(readerSessionCookie);
  const reader = await readReaderSession(cookie?.value);
  const catalog = (await listJournalStories()).map(({ body, ...summary }) => summary);
  return (
    <html lang="en" data-account-reader={reader ?? undefined} suppressHydrationWarning>
      <head>
        <script id="journal-stories" type="application/json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalog).replace(/</g, '\\u003c') }} />
        <script dangerouslySetInnerHTML={{ __html: journalEntryScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
