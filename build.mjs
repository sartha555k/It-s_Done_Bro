import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { siteName, stories, topics } from './stories.mjs';

const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '';
const intro = 'Personal essays and field notes on building things, paying attention, and figuring it out along the way.';
const escape = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const route = story => `/stories/${story.slug}/`;
const usernamePattern = String.raw`(?:\p{L}\p{M}*){3,24}`;
const formatDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const symbols = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  search: '<circle cx="10.7" cy="10.7" r="6.2"/><path d="m15.3 15.3 4.3 4.3"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  bookmark: '<path d="M6 5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15l-6-4-6 4Z"/>',
  eye: '<path d="M2.5 12s3.5-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.5 5.5-9.5 5.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.4"/>',
  exit: '<path d="M11 5H5v14h6m-2-7h12m-4-4 4 4-4 4"/>',
  book: '<path d="M12 6a9 9 0 0 0-8-2v14a9 9 0 0 1 8 2 9 9 0 0 1 8-2V4a9 9 0 0 0-8 2Zm0 0v14"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  heart: '<path d="M20.8 8.9c0 4-8.8 9-8.8 9s-8.8-5-8.8-9a4.6 4.6 0 0 1 8.8-1.7 4.6 4.6 0 0 1 8.8 1.7Z"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2"/>',
  message: '<path d="M20 11.5a7.7 7.7 0 0 1-8 7.5 8.5 8.5 0 0 1-3.7-.8L4 20l1.4-4A7.2 7.2 0 0 1 4 11.5 7.7 7.7 0 0 1 12 4a7.7 7.7 0 0 1 8 7.5Z"/>',
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
const mark = '<svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M8 21 14 11m0 10 6-10m0 10 6-10" stroke="white" stroke-width="2.15" stroke-linecap="round"/></svg>';
const brand = `<a class="brand" href="/" aria-label="${escape(siteName)} home">${mark}<span>${escape(siteName)}</span></a>`;

function shell({ title, description = intro, path = '/', story, body, active, homePage = false, privatePage = false }) {
  const url = origin + path;
  const cover = origin + `/images/${story?.image || 'stairs'}-card.jpg`;
  const pageTitle = title ? `${title} | ${siteName}` : `${siteName} — An independent journal`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(pageTitle)}</title>
<meta name="description" content="${escape(description)}">
${origin ? `<link rel="canonical" href="${escape(url)}"><meta property="og:url" content="${escape(url)}">` : ''}
${privatePage ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="${story ? 'article' : 'website'}">
<meta property="og:site_name" content="${escape(siteName)}">
<meta property="og:title" content="${escape(title || siteName)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${escape(cover)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(story?.alt || stories[0].alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title || siteName)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${escape(cover)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script type="module" src="/app.mjs"></script>
</head>
<body${homePage ? ' data-home-page' : ''}>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="frame header-inner">
    ${brand}
    <nav aria-label="Main navigation">
      <a href="/" ${active === 'journal' ? 'aria-current="page"' : ''}>Journal</a>
      <a href="/about/" ${active === 'about' ? 'aria-current="page"' : ''}>About</a>
    </nav>
    <div class="header-actions">
      <button class="icon-button" type="button" id="open-search" aria-label="Search stories">${icon('search')}<span class="dashboard-search-label hidden">Search stories</span></button>
      <button class="button reader-button" type="button" id="open-profile" data-open-profile>${icon('user')}<span>Reader profile</span></button>
    </div>
  </div>
</header>
${body}
<footer class="footer frame">
  <div>${brand}<p>An independent journal.</p></div>
  <nav aria-label="Footer navigation"><a href="/#stories">All stories</a><a href="/about/">About</a><a href="/studio/">Writer access ${icon('diagonal')}</a></nav>
</footer>
<dialog id="search-dialog" aria-labelledby="search-heading">
  <div class="dialog-top"><h2 id="search-heading">Search stories</h2><button class="icon-button" data-close aria-label="Close search">${icon('close')}</button></div>
  <input type="search" id="story-search" aria-label="Search by title or topic" placeholder="Search by title or topic" autocomplete="off">
  <div id="search-results" class="search-results"></div>
</dialog>
<dialog id="profile-dialog" aria-labelledby="profile-heading">
  <div class="dialog-top"><h2 id="profile-heading">Reader profile</h2><button class="icon-button" data-close aria-label="Close profile">${icon('close')}</button></div>
  <p>Choose a username to react and join the conversation.</p>
  <form id="profile-form" class="stack">
    <label for="username">Username</label>
    <input id="username" name="username" required pattern="${usernamePattern}" title="Use 3–24 letters only." autocomplete="nickname" aria-describedby="username-help">
    <small id="username-help">Use 3–24 letters only. Saved on this device.</small>
    <button class="button primary" type="submit">Save profile ${icon('arrow')}</button>
  </form>
</dialog>
<dialog id="share-dialog" aria-labelledby="share-heading">
  <div class="dialog-top"><h2 id="share-heading">Share this story</h2><button class="icon-button" data-close aria-label="Close sharing">${icon('close')}</button></div>
  <img id="share-image" alt="">
  <div class="mt-[15px] flex flex-wrap gap-[7px]">
    <button id="copy-link" class="button primary" type="button">Copy link</button>
    <a id="download-card" class="button quiet" download>Download image</a>
  </div>
</dialog>
<div id="announcement" role="status" class="toast" hidden></div>
</body>
</html>`;
}

const meta = story => `<div class="story-meta"><span>${escape(story.author)}</span><span class="meta-dot"></span><time datetime="${escape(story.date)}">${formatDate.format(new Date(story.date))}</time><span class="meta-dot"></span><span>${story.minutes} min read</span></div>`;
const picture = (story, className = '', eager = false) => `<img class="${className}" src="/images/${story.image}.webp" alt="${escape(story.alt)}" width="1440" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const badge = topic => `<span class="topic-label" data-tone="${topic.toLowerCase()}">${escape(topic)}</span>`;
const featured = stories[0];
const storyBookmark = (slug = '') => `<button type="button" class="icon-button bookmark-button" data-bookmark="${slug}" aria-label="Bookmark" aria-pressed="false">${icon('bookmark')}</button>`;
const card = (story, { preview = false } = {}) => `<article class="feed-card" data-story-topic="${escape(story.topic)}">
  <div class="feed-copy min-w-0">
    <div class="feed-meta">${badge(story.topic)}<span>${story.minutes} min read</span></div>
    <h3><a href="${route(story)}">${escape(story.title)}</a></h3>
    <p>${escape(story.description)}</p>
  </div>
  <a class="feed-thumbnail" href="${route(story)}" aria-label="Read ${escape(story.title)}">${picture(story)}</a>
  ${preview ? '' : `<div class="feed-card-actions">
    ${storyBookmark(story.slug)}
    <button type="button" class="icon-button story-preview-button" data-story-preview="${escape(story.slug)}" aria-label="Preview ${escape(story.title)}" aria-haspopup="dialog" aria-controls="story-preview-dialog">${icon('eye')}</button>
  </div>`}
</article>`;

const login = `<section class="login-page" id="demo-login" aria-labelledby="login-title">
  <div class="login-form-side">
    ${brand}
    <div class="login-copy">
      <h1 id="login-title">Sign in to<br>the journal<span>.</span></h1>
      <p>Choose a username to open your reading room.</p>
      <form id="demo-login-form" class="stack">
        <label for="demo-username">Username</label>
        <input id="demo-username" name="username" required pattern="${usernamePattern}" title="Use 3–24 letters only." autocomplete="nickname" placeholder="e.g. curiousreader" aria-describedby="demo-login-note">
        <button class="button primary" type="submit">Enter the journal ${icon('arrow')}</button>
        <button class="button quiet" type="button" id="demo-account">Try the demo</button>
      </form>
      <p class="login-note" id="demo-login-note">Demo login. Use 3–24 letters only.</p>
      <noscript><p>Enable JavaScript to use the demo login.</p></noscript>
    </div>
    <p class="login-caption">An independent journal.</p>
  </div>
  <section class="login-preview" aria-roledescription="carousel" aria-labelledby="login-preview-title">
    <div class="login-preview-heading">
      <h2 id="login-preview-title">From the journal</h2>
      <button type="button" class="icon-button" id="preview-rotation" aria-label="Pause carousel" hidden>
        <span data-pause-icon>${icon('pause')}</span><span data-play-icon hidden>${icon('play')}</span>
      </button>
    </div>
    <div class="login-preview-slides grid" aria-live="off" aria-atomic="true">
      ${stories.map((story, index) => `
      <div class="login-preview-slide" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${stories.length}" ${index ? 'inert' : ''}>
        ${card(story, { preview: true })}
      </div>`).join('')}
    </div>
    <div class="login-preview-controls" role="group" aria-label="Preview controls" hidden>
      <button type="button" class="icon-button" id="preview-previous" aria-label="Previous story">${icon('back')}</button>
      <div class="flex items-center justify-center">
        ${stories.map((story, index) => `<button type="button" data-preview-index="${index}" aria-label="Preview ${escape(story.title)}" ${index ? '' : 'aria-current="true"'}></button>`).join('')}
      </div>
      <button type="button" class="icon-button" id="preview-next" aria-label="Next story">${icon('arrow')}</button>
    </div>
  </section>
</section>`;

const home = `<main id="main">
  ${login}
  <div class="frame dashboard" id="reading-dashboard" hidden>
    <aside class="left-sidebar" aria-label="Reading room navigation">
      <button class="sidebar-profile" type="button" data-open-profile>
        <span class="profile-avatar" data-avatar aria-hidden="true"></span>
        <span class="sidebar-identity min-w-0"><strong data-profile-name></strong><small>Reader profile</small></span>
        ${icon('diagonal')}
      </button>
      <nav class="dashboard-nav" aria-label="Reading room">
        <a href="#reading-room" class="dashboard-nav-active">${icon('grid')} Feed</a>
        <a href="#bookmarks">${icon('bookmark')} Bookmarks</a>
        <a href="/about/">${icon('book')} About</a>
      </nav>
      <button type="button" class="sign-out" id="demo-sign-out">${icon('exit')} Sign out</button>
    </aside>

    <div class="dashboard-workspace">
      <div class="dashboard-feed" role="region" aria-label="Story feed" tabindex="0">
        <section id="reading-room" class="dashboard-hero" aria-labelledby="room-title">
          <div class="hero-copy">
            <h1 id="room-title" tabindex="-1">The reading room<span>.</span></h1>
            <p>Personal essays on building, design, and everyday life.</p>
            <a class="button hero-link" href="${route(featured)}">Read featured story ${icon('arrow')}</a>
          </div>
          <div class="hero-art relative overflow-hidden">${picture(featured)}</div>
        </section>
        <section id="stories" class="mt-6" aria-labelledby="latest-heading">
          <div class="feed-heading">
            <h2 id="latest-heading">Latest stories</h2>
            <div class="filters" aria-label="Filter stories by topic" role="group">${['All', ...topics].map(topic => `<button type="button" data-filter="${topic}" aria-pressed="${topic === 'All'}">${topic}</button>`).join('')}</div>
          </div>
          <div class="grid gap-2" id="story-grid">${stories.map(story => card(story)).join('')}</div>
          <p id="filter-empty" hidden>There are no stories in this topic yet.</p>
        </section>
        <section class="mt-5" id="all-bookmarks" aria-labelledby="all-bookmarks-title" hidden>
          <h2 class="text-3xl" id="all-bookmarks-title">All bookmarks</h2>
          <ul id="full-bookmark-list" class="bookmark-list"></ul>
        </section>
        <footer class="feed-footer">
          <a class="text-link" href="/studio/">Writer access ${icon('diagonal')}</a>
        </footer>
      </div>

      <aside class="right-sidebar" aria-label="Profile and bookmarks">
        <section class="side-panel reader-panel" aria-labelledby="reader-title">
          <h2 id="reader-title">Your profile</h2>
          <div class="reader-identity">
            <span class="profile-avatar" data-avatar aria-hidden="true"></span>
            <div><strong data-profile-name></strong><small>Reader</small></div>
          </div>
          <button class="button quiet" type="button" data-open-profile>Edit profile ${icon('diagonal')}</button>
        </section>
        <section class="side-panel bookmark-panel" id="bookmarks" aria-labelledby="bookmarks-title">
          <div class="flex items-center justify-between gap-2.5"><h2 id="bookmarks-title">Bookmarks</h2><span class="bookmark-count" id="bookmark-count">0</span></div>
          <div class="bookmark-empty" id="bookmark-empty">
            ${icon('bookmark')}
            <p>Save a story to read it later.</p>
          </div>
          <ul id="bookmark-list" class="bookmark-list" hidden></ul>
          <a class="text-link mt-2" href="#all-bookmarks" id="all-bookmarks-link" hidden>View all bookmarks ${icon('arrow')}</a>
        </section>
      </aside>
    </div>
  </div>
  <dialog id="story-preview-dialog" aria-labelledby="quick-preview-title" aria-describedby="quick-preview-description">
    <div class="quick-preview-heading">
      <h2 id="quick-preview-title"></h2>
      <button class="icon-button" type="button" data-close aria-label="Close story preview" autofocus>${icon('close')}</button>
    </div>
    <div class="feed-meta mb-3">
      <span class="topic-label" id="quick-preview-topic"></span><span id="quick-preview-time"></span>
    </div>
    <p id="quick-preview-description"></p>
    <img id="quick-preview-cover" width="1440" height="900" alt="" hidden>
    <p id="quick-preview-excerpt"></p>
    <a class="button primary" id="quick-preview-link">Read full story ${icon('arrow')}</a>
  </dialog>
</main>`;

function article(story) {
  return `<main id="main" class="frame article-page" data-article="${story.slug}">
    <a class="text-link back-link" href="/#stories">${icon('back')} All stories</a>
    <article>
      <header class="article-heading">
        <h1>${escape(story.title)}</h1>
        <p>${escape(story.description)}</p>
        <div class="article-byline">${badge(story.topic)}${meta(story)}</div>
      </header>
      <div class="article-cover">${picture(story, '', true)}</div>
      <div class="article-body reading-column mx-auto max-w-[680px]">
        ${story.body.map(([heading, ...paragraphs]) => `<section><h2>${escape(heading)}</h2>${paragraphs.map(p => `<p>${escape(p)}</p>`).join('')}</section>`).join('')}
      </div>
    </article>
    ${discussion()}
  </main>`;
}

function discussion() {
  return `<div class="reading-column mx-auto max-w-[680px] discussion">
    <div class="article-actions">
      <button class="button quiet" id="react" type="button" aria-pressed="false">${icon('heart')} <span>Like</span></button>
      <a class="button quiet" href="#comments">${icon('message')} Comments</a>
      ${storyBookmark()}
      <button id="share-story" class="button quiet" type="button">${icon('share')} Share</button>
    </div>
    <section id="comments" aria-labelledby="comments-heading">
      <h2 id="comments-heading">In the comments</h2>
      <p id="comment-empty">Be the first to leave a comment.</p>
      <ul id="comment-list" class="comment-list m-0 list-none p-0"></ul>
      <form id="comment-form" class="stack">
        <label for="comment">Your comment</label>
        <textarea id="comment" name="comment" rows="3" required maxlength="1200" placeholder="What stayed with you?"></textarea>
        <button class="button primary" type="submit">Post comment ${icon('arrow')}</button>
      </form>
    </section>
  </div>`;
}

const about = `<main id="main" class="frame info-page">
  <div class="reading-column mx-auto max-w-[680px]">
    <h1>About ${escape(siteName)}<span aria-hidden="true">.</span></h1>
    <p class="standfirst">${intro}</p>
    <h2>For readers</h2>
    <p>Every story is open to read. Pick a username when you want to leave a comment or react to something that stayed with you.</p>
    <h2>For writers</h2>
    <p>${escape(siteName)} is written by its editors and invited contributors. If an editor sends you an invitation, open the link to get to the writing desk.</p>
    <a class="button primary" href="/#stories">Explore the journal ${icon('arrow')}</a>
  </div>
</main>`;

const studio = `<main id="main" class="frame info-page">
  <div class="reading-column mx-auto max-w-[680px]">
    <p id="studio-message" class="notice" role="status" hidden></p>
    <section id="studio-locked">
      <h1>Writer access<span>.</span></h1>
      <p class="standfirst">Open an invitation from one of our editors to access the writing desk.</p>
      <a class="button quiet" href="/#stories">${icon('back')} Back to stories</a>
    </section>
    <section id="studio-editor" hidden>
      <h1>Writing desk<span>.</span></h1>
      <p class="notice">Frontend preview. Drafts, invitations, and published previews live in this browser.</p>
      <div class="invite-panel" id="invite-panel" hidden>
        <h2>Invite a writer</h2>
        <button class="button quiet" id="create-invite" type="button">Create invite link ${icon('diagonal')}</button>
        <label id="invite-output" hidden>One-time preview link<input id="invite-link" readonly></label>
      </div>
      <form class="stack" id="editor-form">
        <label for="draft-title">Title</label><input id="draft-title" name="title" required maxlength="120">
        <label for="draft-deck">Summary</label><input id="draft-deck" name="description" required maxlength="240">
        <label for="draft-topic">Topic</label><select id="draft-topic" name="topic">${topics.map(topic => `<option>${topic}</option>`).join('')}</select>
        <label for="draft-body">Story</label><textarea id="draft-body" name="body" rows="9" required placeholder="Use a blank line between paragraphs."></textarea>
        <div class="editor-actions mt-3 flex flex-wrap gap-2"><button class="button quiet" type="button" id="save-draft">Save draft</button><button class="button primary" type="submit">Publish local preview ${icon('arrow')}</button></div>
      </form>
    </section>
  </div>
</main>`;

const preview = `<main id="main" class="frame article-page">
  <a class="text-link back-link" href="/#stories">${icon('back')} All stories</a>
  <div id="preview-story"></div>
  <div id="preview-discussion" hidden>${discussion()}</div>
</main>`;

const missing = `<main id="main" class="frame info-page"><div class="reading-column mx-auto max-w-[680px]"><h1>Story not found<span>.</span></h1><p class="standfirst">This page may have moved. The journal has the latest stories.</p><a class="button primary" href="/">Back to the journal ${icon('arrow')}</a></div></main>`;

await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
const save = async (file, content) => {
  const target = join('dist', file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
};
await Promise.all([
  save('index.html', shell({ active: 'journal', body: home, homePage: true })),
  save('about/index.html', shell({ title: 'About', path: '/about/', active: 'about', body: about })),
  save('studio/index.html', shell({ title: 'Writer access', path: '/studio/', privatePage: true, body: studio })),
  save('preview/index.html', shell({ title: 'Local story preview', path: '/preview/', privatePage: true, body: preview })),
  save('404.html', shell({ title: 'Page not found', privatePage: true, body: missing })),
  save('stories.mjs', await readFile('stories.mjs')),
  ...stories.map(story => save(`stories/${story.slug}/index.html`, shell({ title: story.title, description: story.description, path: route(story), story, body: article(story) }))),
]);
console.log(`Built ${siteName} with ${stories.length} published stories.`);
