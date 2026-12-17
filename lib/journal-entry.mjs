import { stories } from '../stories.mjs';
import { feedFragments, readerStorageKey, storyPath } from './journal.mjs';

// Run in the document head so the first paint and the incoming view-transition
// snapshot both use the correct landing view, even before React hydrates.
export const journalEntryScript = `
if (location.pathname === '/') {
  let showFeed = Boolean(document.documentElement.dataset.accountReader) || ${JSON.stringify(feedFragments)}.includes(location.hash);
  if (!showFeed && location.hash !== '#sign-in') {
    try {
      showFeed = localStorage.getItem(${JSON.stringify(readerStorageKey('demo-session'))}) === 'true';
    } catch {}
  }
  document.documentElement.dataset.journalView = showFeed ? 'feed' : 'login';
}

// The incoming document chooses how the outgoing and incoming snapshots turn.
addEventListener('pagereveal', (event) => {
  const types = event.viewTransition?.types;
  const source = window.navigation?.activation?.from?.url || document.referrer;
  if (!types || !source) return;
  const previous = new URL(source);
  if (previous.origin !== location.origin) return;

  const paths = ${JSON.stringify(stories.map(storyPath))};
  const storyIndex = (path) => paths.indexOf(path.endsWith('/') ? path : path + '/');
  const from = storyIndex(previous.pathname);
  const to = storyIndex(location.pathname);
  if (from >= 0 && to >= 0 && from !== to) {
    types.add(to > from ? 'book-next' : 'book-previous');
  } else if (from < 0 && to >= 0) {
    types.add('book-open');
  } else if (from >= 0 && location.pathname === '/' && document.documentElement.dataset.journalView === 'feed') {
    types.add('book-close');
  }
});
`;
