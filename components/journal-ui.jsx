import { siteName } from '../stories.mjs';

const symbols = {
  arrow: <> <path d="M4 12h15m-6-6 6 6-6 6"/> </>,
  diagonal: <> <path d="M6 18 18 6M8 6h10v10"/> </>,
  back: <> <path d="M20 12H5m6 6-6-6 6-6"/> </>,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  search: <> <circle cx="10.7" cy="10.7" r="6.2"/><path d="m15.3 15.3 4.3 4.3"/> </>,
  user: <> <circle cx="12" cy="8" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/> </>,
  grid: <> <rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/> </>,
  bookmark: <> <path d="M6 5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15l-6-4-6 4Z"/> </>,
  eye: <> <path d="M2.5 12s3.5-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.5 5.5-9.5 5.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.4"/> </>,
  exit: <> <path d="M11 5H5v14h6m-2-7h12m-4-4 4 4-4 4"/> </>,
  book: <> <path d="M12 6a9 9 0 0 0-8-2v14a9 9 0 0 1 8 2 9 9 0 0 1 8-2V4a9 9 0 0 0-8 2Zm0 0v14"/> </>,
  pause: <> <path d="M9 5v14m6-14v14"/> </>,
  play: <> <path d="m8 5 11 7-11 7Z"/> </>,
  close: <> <path d="m6 6 12 12M18 6 6 18"/> </>,
  share: <> <path d="M12 15V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2"/> </>,
  message: <> <path d="M20 11.5a7.7 7.7 0 0 1-8 7.5 8.5 8.5 0 0 1-3.7-.8L4 20l1.4-4A7.2 7.2 0 0 1 4 11.5 7.7 7.7 0 0 1 12 4a7.7 7.7 0 0 1 8 7.5Z"/> </>,
};

export function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{symbols[name]}</svg>;
}

export function Brand() {
  return <a className="brand" href="/" aria-label={`${siteName} home`}>
    <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M8 21 14 11m0 10 6-10m0 10 6-10" stroke="white" strokeWidth="2.15" strokeLinecap="round"/></svg>
    <span>{siteName}</span>
  </a>;
}

export function StoryImage({ story, eager = false }) {
  return <img src={`/images/${story.image}.webp`} alt={story.alt} width="1440" height="900" loading={eager ? undefined : 'lazy'} fetchPriority={eager ? 'high' : undefined} />;
}

const shortDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function StoryDate({ date, className }) {
  return <time className={className} dateTime={date}>{shortDate.format(new Date(date))}</time>;
}

export function Topic({ topic }) {
  return <span className="topic-label" data-tone={topic.toLowerCase()}>{topic}</span>;
}

export function BookmarkButton({ slug = '' }) {
  return <button type="button" className="icon-button bookmark-button" data-bookmark={slug} aria-label="Bookmark" aria-pressed="false"><Icon name="bookmark" /></button>;
}
