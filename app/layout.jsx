import './globals.css';
import { metadataBase } from '../lib/metadata.mjs';

export const metadata = { metadataBase, icons: { icon: '/favicon.svg' } };

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
