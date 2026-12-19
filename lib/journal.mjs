export const intro = 'Personal essays and field notes on building things, paying attention, and figuring it out along the way.';
export const storyPath = story => `/stories/${story.slug}/`;
export const usernamePattern = String.raw`(?:\p{L}\p{M}*){3,24}`;
export const readerStorageKey = name => `its-done-bro:${name}`;
export const dashboardPages = { '#bookmarks': 'bookmarks', '#all-bookmarks': 'bookmarks', '#about': 'about' };
export const feedFragments = ['#reading-room', '#stories', ...Object.keys(dashboardPages)];
