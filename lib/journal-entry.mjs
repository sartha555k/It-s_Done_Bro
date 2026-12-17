import { stories } from '../stories.mjs';
import { feedFragments, readerStorageKey, storyPath } from './journal.mjs';

// Run in the document head so the first paint and the incoming view-transition
// snapshot both use the correct landing view, even before React hydrates.
export const journalEntryScript = `
if (location.pathname === '/') {
  const feedAnchors = ${JSON.stringify(feedFragments)};
  const reloading = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  let showFeed = Boolean(document.documentElement.dataset.accountReader) || feedAnchors.includes(location.hash);
  if (!showFeed && location.hash !== '#sign-in') {
    try {
      showFeed = localStorage.getItem(${JSON.stringify(readerStorageKey('demo-session'))}) === 'true';
    } catch {}
  }
  if (showFeed && reloading) {
    // A reload opens the reading room at the top. Apply this before the
    // browser resolves the fragment or restores the nested feed scroll.
    const previousRestoration = history.scrollRestoration;
    const keepBook = location.hash === '#stories';
    const homePath = location.pathname + location.search;
    history.scrollRestoration = 'manual';
    if (keepBook) {
      // Keep the book visible while the native anchor positions its first page.
      document.documentElement.dataset.bookView = '';
      addEventListener('hashchange', () => {
        if (location.hash !== '#stories') delete document.documentElement.dataset.bookView;
      });
    }
    if (feedAnchors.includes(location.hash) && location.hash !== '#reading-room') {
      history.replaceState(history.state, '', homePath + '#reading-room');
    }
    addEventListener('pageshow', () => {
      setTimeout(() => {
        // Restoring the stories URL via replaceState does not move the viewport.
        if (keepBook && location.pathname + location.search + location.hash === homePath + '#reading-room') {
          history.replaceState(history.state, '', homePath + '#stories');
        }
        history.scrollRestoration = previousRestoration;
      }, 0);
    }, { once: true });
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

// The mobile spread uses the outer main region as its scroll container.
// Its content must exist before we can position the Reading Room inside it.
export const journalBookPositionScript = `
if ('bookView' in document.documentElement.dataset &&
    getComputedStyle(document.getElementById('main')).overflowY === 'auto') {
  document.getElementById('reading-room').scrollIntoView({ behavior: 'instant' });
}
`;
