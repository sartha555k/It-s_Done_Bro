import './globals.css';
import { journalEntryScript } from '../lib/journal-entry.mjs';
import { metadataBase } from '../lib/metadata.mjs';

export const metadata = { metadataBase, icons: { icon: '/favicon.svg' } };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: journalEntryScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
