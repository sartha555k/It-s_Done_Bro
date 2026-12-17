import './globals.css';
import { cookies } from 'next/headers';
import { journalEntryScript } from '../lib/journal-entry.mjs';
import { metadataBase } from '../lib/metadata.mjs';
import { readerSessionCookie, readReaderSession } from '../lib/reader-auth.mjs';

export const metadata = { metadataBase, icons: { icon: '/favicon.svg' } };

export default async function RootLayout({ children }) {
  const cookie = (await cookies()).get(readerSessionCookie);
  const reader = await readReaderSession(cookie?.value);
  return (
    <html lang="en" data-account-reader={reader ?? undefined} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: journalEntryScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
