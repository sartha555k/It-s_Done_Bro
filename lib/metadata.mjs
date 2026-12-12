import { siteName, stories } from '../stories.mjs';
import { intro } from './journal.mjs';

export const metadataBase = new URL(process.env.SITE_URL || 'http://127.0.0.1:4173');

export function journalMetadata({ title, path = '/', story, privatePage = false } = {}) {
  const label = title || story?.title || siteName;
  const description = story?.description || intro;
  const image = {
    url: `/images/${story?.image || stories[0].image}-card.jpg`,
    width: 1200,
    height: 630,
    alt: story?.alt || stories[0].alt,
  };
  return {
    title: title || story?.title ? `${label} | ${siteName}` : `${siteName} — An independent journal`,
    description,
    alternates: { canonical: path },
    ...(privatePage ? { robots: { index: false } } : {}),
    openGraph: {
      type: story ? 'article' : 'website',
      siteName,
      title: label,
      description,
      url: path,
      images: [image],
      ...(story ? { publishedTime: story.date, section: story.topic } : {}),
    },
    twitter: { card: 'summary_large_image', title: label, description, images: [image] },
  };
}
