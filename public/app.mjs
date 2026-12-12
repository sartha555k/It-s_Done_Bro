import { siteName, stories } from './stories.mjs';

const $ = selector => document.querySelector(selector);
const element = (tag, copy, className) => {
  const node = document.createElement(tag);
  if (copy) node.textContent = copy;
  if (className) node.className = className;
  return node;
};
const key = name => `its-done-bro:${name}`;
function read(name, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key(name))) ?? fallback;
  } catch {
    return fallback;
  }
}
function store(name, value) {
  try {
    localStorage.setItem(key(name), JSON.stringify(value));
    return true;
  } catch {
    announce('This browser could not save your changes.');
    return false;
  }
}

let announcementTimer;
function announce(message) {
  const box = $('#announcement');
  box.hidden = false;
  box.textContent = message;
  clearTimeout(announcementTimer);
  announcementTimer = setTimeout(() => { box.hidden = true; }, 4400);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    announce('Link copied.');
  } catch {
    announce('Clipboard access is unavailable. Copy the address from the address bar.');
  }
}

const localStoryLink = story => `/preview/?story=${encodeURIComponent(story.slug)}`;
const storyLink = story => story.local ? localStoryLink(story) : `/stories/${story.slug}/`;
const published = () => read('published', []);
const allStories = () => [...published(), ...stories];

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

const searchDialog = $('#search-dialog');
const searchInput = $('#story-search');
function showResults() {
  const query = searchInput.value.trim().toLowerCase();
  const matches = allStories().filter(story =>
    [story.title, story.topic, story.author, story.description].join(' ').toLowerCase().includes(query)
  );
  const results = matches.map(story => {
    const link = element('a');
    link.href = storyLink(story);
    link.append(element('strong', story.title), element('small', story.topic));
    return link;
  });
  $('#search-results').replaceChildren(...(results.length ? results : [element('p', 'No stories match your search.')]));
}
$('#open-search').addEventListener('click', () => {
  searchInput.value = '';
  showResults();
  searchDialog.showModal();
  searchInput.focus();
});
searchInput.addEventListener('input', showResults);

const profileDialog = $('#profile-dialog');
const username = $('#username');
let afterProfile;
function reader() { return read('reader', ''); }
function openProfile(action) {
  afterProfile = action;
  username.value = reader();
  profileDialog.showModal();
  username.focus();
}
function updateProfileLabel() {
  $('#open-profile span').textContent = reader() ? `@${reader()}` : 'Reader profile';
}
function asReader(action) {
  if (reader()) action();
  else openProfile(action);
}
$('#open-profile').addEventListener('click', () => openProfile());
$('#profile-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!store('reader', username.value.trim())) return;
  const action = afterProfile;
  profileDialog.close();
  updateProfileLabel();
  announce('Reader profile saved.');
  action?.();
});
updateProfileLabel();

const storyGrid = $('#story-grid');
if (storyGrid) {
  for (const story of [...published()].reverse()) {
    const card = element('article', '', 'story-card');
    card.dataset.storyTopic = story.topic;
    const link = element('a', '', 'card-link');
    link.href = localStoryLink(story);
    const cover = element('div', '', 'card-image');
    const image = element('img');
    image.src = '/images/stairs.webp';
    image.alt = '';
    image.loading = 'lazy';
    cover.append(image);
    const heading = element('div', '', 'card-heading');
    heading.append(element('h3', story.title));
    link.append(cover, element('span', story.topic, 'topic-label'), heading, element('p', story.description), element('small', 'Local preview'));
    card.append(link);
    storyGrid.prepend(card);
  }
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  function filterStories(topic) {
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
    let shown = 0;
    for (const card of storyGrid.children) {
      card.hidden = topic !== 'All' && card.dataset.storyTopic !== topic;
      if (!card.hidden) shown++;
    }
    $('#filter-empty').hidden = shown > 0;
  }
  for (const button of filters) button.addEventListener('click', () => filterStories(button.dataset.filter));
}

function setupDiscussion(story) {
  const part = partName => `${partName}:${story.slug}`;
  const react = $('#react');
  function updateReaction() {
    const liked = read(part('liked'), false);
    react.setAttribute('aria-pressed', String(liked));
    react.querySelector('span').textContent = liked ? 'Liked' : 'Like';
  }
  updateReaction();
  react.addEventListener('click', () => asReader(() => {
    if (store(part('liked'), !read(part('liked'), false))) updateReaction();
  }));
  const format = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });
  function renderComments() {
    const comments = read(part('comments'), []);
    $('#comment-empty').hidden = comments.length > 0;
    $('#comment-list').replaceChildren(...comments.map(comment => {
      const item = element('li');
      const time = element('time', format.format(new Date(comment.date)));
      time.dateTime = comment.date;
      item.append(element('strong', `@${comment.username}`), time, element('p', comment.body));
      return item;
    }));
  }
  renderComments();
  const comment = $('#comment');
  comment.addEventListener('input', () => comment.setCustomValidity(''));
  $('#comment-form').addEventListener('submit', event => {
    event.preventDefault();
    const body = comment.value.trim();
    if (!body) {
      comment.setCustomValidity('Write a comment before posting.');
      comment.reportValidity();
      return;
    }
    asReader(() => {
      const comments = read(part('comments'), []);
      comments.push({ username: reader(), date: new Date().toISOString(), body });
      if (!store(part('comments'), comments)) return;
      comment.value = '';
      renderComments();
      announce('Comment posted.');
      comment.focus();
    });
  });

  if (story.local) {
    $('#share-story').hidden = true;
    return;
  }
  $('#share-story').addEventListener('click', () => {
    const path = `/images/${story.image}-card.jpg`;
    $('#share-image').src = path;
    $('#share-image').alt = `${siteName} share card for ${story.title}`;
    $('#download-card').href = path;
    $('#download-card').download = `its-done-bro-${story.slug}.jpg`;
    $('#share-dialog').showModal();
  });
  $('#copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(new URL(storyLink(story), location.origin).href);
      $('#copy-link').textContent = 'Link copied';
      setTimeout(() => { $('#copy-link').textContent = 'Copy link'; }, 2100);
    } catch {
      $('#share-dialog').close();
      announce('Clipboard access is unavailable. Copy the address from the address bar.');
    }
  });
}

const article = $('[data-article]');
if (article) setupDiscussion(stories.find(story => story.slug === article.dataset.article));

const preview = $('#preview-story');
if (preview) {
  const slug = new URLSearchParams(location.search).get('story');
  const draft = published().find(story => story.slug === slug);
  const header = element('header', '', 'article-heading');
  if (draft) {
    document.title = `${draft.title} | ${siteName} local preview`;
    header.append(element('h1', draft.title), element('p', draft.description), element('span', draft.topic, 'topic-label'));
    const body = element('div', '', 'article-body reading-column');
    body.append(element('p', 'Local preview. This story is available in this browser.', 'notice'));
    for (const paragraph of draft.body.split(/\n\s*\n/)) body.append(element('p', paragraph));
    preview.append(header, body);
    $('#preview-discussion').hidden = false;
    setupDiscussion(draft);
  } else {
    header.append(element('h1', 'Preview unavailable.'), element('p', 'Local stories can only be opened in the browser where they were published.'));
    preview.append(header);
  }
}

const editor = $('#editor-form');
if (editor) {
  const parameters = new URLSearchParams(location.search);
  const invitation = new URLSearchParams(location.hash.slice(1)).get('invite');
  const owner = parameters.get('demo') === 'owner';
  let access = read('writer-access', { claimed: false, invitations: [] });
  if (invitation) {
    const valid = access.invitations.includes(invitation);
    const claimedAccess = { claimed: true, invitations: access.invitations.filter(token => token !== invitation) };
    const accepted = valid && store('writer-access', claimedAccess);
    if (accepted) access = claimedAccess;
    const message = $('#studio-message');
    message.textContent = accepted ? 'Preview invitation accepted.' : 'This invitation has expired or was created in a different browser.';
    message.hidden = false;
    history.replaceState(null, '', location.pathname + location.search);
  }
  if (owner || access.claimed) {
    $('#studio-locked').hidden = true;
    $('#studio-editor').hidden = false;
    const draftKey = owner ? 'draft:editor' : 'draft:writer';
    const draft = read(draftKey, null);
    if (draft) {
      for (const [name, value] of Object.entries(draft)) editor.elements.namedItem(name).value = value;
    }
    function draftData() {
      return Object.fromEntries(Array.from(new FormData(editor), ([name, value]) => [name, value.trim()]));
    }
    $('#save-draft').addEventListener('click', () => {
      if (store(draftKey, draftData())) announce('Draft saved on this device.');
    });
    editor.addEventListener('submit', event => {
      event.preventDefault();
      const data = draftData();
      for (const [name, value] of Object.entries(data)) {
        if (!value) {
          const field = editor.elements.namedItem(name);
          announce('Complete each field before publishing.');
          field.focus();
          return;
        }
      }
      const created = {
        ...data, local: true, slug: crypto.randomUUID(),
        author: reader() || (owner ? 'Editor' : 'Invited writer'),
      };
      if (store('published', [created, ...published()])) {
        store(draftKey, null);
        location.assign(localStoryLink(created));
      }
    });
    if (owner) {
      $('#invite-panel').hidden = false;
      $('#create-invite').addEventListener('click', () => {
        const token = crypto.randomUUID();
        const current = read('writer-access', access);
        const updated = { ...current, invitations: [...current.invitations, token] };
        if (!store('writer-access', updated)) return;
        const input = $('#invite-link');
        input.value = new URL(`/studio/#invite=${token}`, location.origin).href;
        $('#invite-output').hidden = false;
        input.select();
        copyText(input.value);
      });
    }
  }
}

addEventListener('storage', event => {
  if (event.key === key('reader')) updateProfileLabel();
});
