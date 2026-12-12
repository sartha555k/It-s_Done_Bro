import { feedFragments, readerStorageKey } from './journal.mjs';

// Run in the document head so the first paint and the incoming view-transition
// snapshot both use the correct landing view, even before React hydrates.
export const journalEntryScript = `
if (location.pathname === '/') {
  let showFeed = ${JSON.stringify(feedFragments)}.includes(location.hash);
  if (!showFeed) {
    try {
      showFeed = localStorage.getItem(${JSON.stringify(readerStorageKey('demo-session'))}) === 'true';
    } catch {}
  }
  document.documentElement.dataset.journalView = showFeed ? 'feed' : 'login';
}
`;
