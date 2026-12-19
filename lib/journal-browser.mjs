import { siteName, stories } from '../stories.mjs';
import { checkInCalendar, checkInDayKey } from './check-ins.mjs';
import { dashboardPages, feedFragments, readerStorageKey as key, storyPath } from './journal.mjs';
import { setupOpinions, updateOpinion } from './opinion-browser.mjs';

const $ = selector => document.querySelector(selector);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function transitionSession(update) {
  if (reduceMotion.matches || !document.startViewTransition
    || !CSS.supports('selector(:active-view-transition-type(session))')) {
    update();
    return;
  }
  document.startViewTransition({ update, types: ['session'] });
}
const element = (tag, copy, className) => {
  const node = document.createElement(tag);
  if (copy) node.textContent = copy;
  if (className) node.className = className;
  return node;
};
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
const storyLink = story => story.local ? localStoryLink(story) : storyPath(story);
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
const accountReader = document.documentElement.dataset.accountReader;
let afterProfile;
function reader() { return accountReader || read('reader', ''); }

async function requestReaderAuth(fields) {
  const response = await fetch('/api/reader-auth/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

async function signOutReader(button) {
  button.disabled = true;
  try {
    await requestReaderAuth({ action: 'signout' });
    store('demo-session', false);
    if (location.pathname === '/') {
      history.replaceState(null, '', '/#sign-in');
      location.reload();
    } else {
      location.assign('/#sign-in');
    }
  } catch {
    announce('Could not sign out. Try again.');
    button.disabled = false;
  }
}

for (const button of document.querySelectorAll('[data-account-sign-out]')) {
  button.addEventListener('click', () => signOutReader(button));
}
addEventListener('pageshow', async event => {
  if (!event.persisted) return;
  try {
    const response = await fetch('/api/reader-auth/', { cache: 'no-store' });
    if (!response.ok) return;
    const session = await response.json();
    if ((session.username || '') !== (accountReader || '')) location.reload();
  } catch {
    // The cached page is still readable while the server is unavailable.
  }
});

function openProfile(action) {
  afterProfile = action;
  $('#reader-account-profile').hidden = !accountReader;
  $('#reader-account-name').textContent = accountReader ? `@${accountReader}` : '';
  $('#profile-form').hidden = Boolean(accountReader);
  if (!accountReader) username.value = reader();
  profileDialog.showModal();
  if (!accountReader) username.focus();
}
function updateProfileLabel() {
  const name = reader();
  $('#open-profile span').textContent = name ? `@${name}` : 'Reader profile';
  for (const label of document.querySelectorAll('[data-profile-name]')) label.textContent = name ? `@${name}` : 'Demo reader';
  for (const avatar of document.querySelectorAll('[data-avatar]')) avatar.textContent = (name || 'D').slice(0, 1).toUpperCase();
}
function asReader(action) {
  if (reader()) action();
  else openProfile(action);
}
for (const control of document.querySelectorAll('[data-open-profile]')) {
  control.addEventListener('click', () => openProfile());
}
$('#profile-form').addEventListener('submit', event => {
  event.preventDefault();
  if (accountReader) return;
  if (!store('reader', username.value.normalize('NFC'))) return;
  const action = afterProfile;
  profileDialog.close();
  updateProfileLabel();
  announce('Reader profile saved.');
  action?.();
});
updateProfileLabel();

function setupStoryPreviews(grid) {
  const popover = $('#story-preview-popover');
  const opinion = popover.querySelector('[data-opinion]');
  const cover = $('#quick-preview-cover');
  const topic = $('#quick-preview-topic');
  const articleLink = $('#quick-preview-link');
  let trigger;
  let openTimer;
  let closeTimer;
  let hoverPreview = false;

  function closePreview() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    trigger?.setAttribute('aria-expanded', 'false');
    trigger = undefined;
    popover.hidden = true;
    if (opinion.dataset.opinion) updateOpinion(opinion, '', read);
  }

  function positionPreview() {
    if (!trigger) return;
    const anchor = trigger.getBoundingClientRect();
    const { clientWidth: width, clientHeight: height } = document.documentElement;
    const scroller = trigger.closest('.dashboard-feed');
    const bounds = (getComputedStyle(scroller).overflowY === 'auto'
      ? scroller
      : trigger.closest('.dashboard-workspace')).getBoundingClientRect();
    if (!anchor.height || anchor.bottom <= bounds.top || anchor.top >= bounds.bottom) {
      closePreview();
      return;
    }

    const margin = 12;
    const gap = 8;
    const panelWidth = popover.offsetWidth;
    const below = height - anchor.bottom - margin;
    const above = anchor.top - margin;
    let side = below >= above ? 'below' : 'above';
    if (anchor.right + panelWidth <= width - margin) side = 'right';
    else if (anchor.left - panelWidth >= margin) side = 'left';

    const isVertical = side === 'below' || side === 'above';
    const room = isVertical ? (side === 'below' ? below : above) - gap : height - margin * 2;
    popover.dataset.side = side;
    popover.style.setProperty('--preview-height', `${Math.max(0, Math.min(380, room))}px`);
    const panelHeight = popover.offsetHeight;
    const alignedLeft = Math.max(margin, Math.min(anchor.right - panelWidth, width - panelWidth - margin));
    const alignedTop = Math.max(margin, Math.min(anchor.top - 14, height - panelHeight - margin));
    popover.style.left = `${side === 'right' ? anchor.right : side === 'left' ? anchor.left - panelWidth : alignedLeft}px`;
    popover.style.top = `${side === 'below' ? anchor.bottom : side === 'above' ? anchor.top - panelHeight : alignedTop}px`;
  }

  function openPreview(button, mode) {
    const story = allStories().find(item => item.slug === button.dataset.storyPreview);
    if (!story || $('dialog[open]')) return;
    closePreview();
    trigger = button;
    hoverPreview = mode === 'hover';
    button.setAttribute('aria-expanded', 'true');
    $('#quick-preview-title').textContent = story.title;
    topic.textContent = story.topic;
    topic.dataset.tone = story.topic.toLowerCase();
    $('#quick-preview-time').textContent = story.local ? 'Local preview' : `${story.minutes} min read`;
    const paragraph = story.local ? story.body.split(/\n\s*\n/, 1)[0] : story.body[0][1];
    const words = paragraph.trim().split(/\s+/);
    $('#quick-preview-excerpt').textContent = words.length > 28
      ? `${words.slice(0, 28).join(' ')}…`
      : paragraph;
    cover.hidden = !story.image;
    if (story.image) {
      cover.src = `/images/${story.image}.webp`;
      cover.alt = story.alt;
    }
    articleLink.href = storyLink(story);
    updateOpinion(opinion, story.slug, read);
    popover.hidden = false;
    positionPreview();
    if (mode === 'keyboard' && trigger) articleLink.focus({ preventScroll: true });
  }

  function closeUnlessHovered() {
    if (!hoverPreview || !trigger) return;
    clearTimeout(closeTimer);
    // Allow the pointer to cross the gap and enter the preview.
    closeTimer = setTimeout(() => {
      if (trigger && !trigger.matches(':hover') && !popover.matches(':hover') && !popover.contains(document.activeElement)) {
        closePreview();
      }
    }, 180);
  }

  for (const button of grid.querySelectorAll('[data-story-preview]')) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(closeTimer);
      if (trigger === button) return;
      closePreview();
      openTimer = setTimeout(() => openPreview(button, 'hover'), 130);
    });
    button.addEventListener('pointerleave', () => {
      clearTimeout(openTimer);
      if (trigger === button) closeUnlessHovered();
    });
    button.addEventListener('click', event => {
      if (event.detail === 0) openPreview(button, 'keyboard');
      else if (event.pointerType === 'mouse' && trigger === button) clearTimeout(closeTimer);
      else if (trigger === button) closePreview();
      else openPreview(button, event.pointerType === 'mouse' ? 'hover' : 'tap');
    });
  }

  popover.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  popover.addEventListener('pointerleave', closeUnlessHovered);
  popover.addEventListener('focusout', event => {
    if (!popover.contains(event.relatedTarget) && !popover.matches(':hover')) closePreview();
  });
  document.addEventListener('pointerdown', event => {
    if (!popover.contains(event.target) && !trigger?.contains(event.target)) closePreview();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !trigger || $('dialog[open]')) return;
    const button = trigger;
    const restoreFocus = popover.contains(document.activeElement);
    closePreview();
    if (restoreFocus) button.focus({ preventScroll: true });
  });
  window.addEventListener('resize', positionPreview);
  window.addEventListener('scroll', event => {
    if (!popover.contains(event.target)) positionPreview();
  }, { capture: true, passive: true });
}

function setupLoginCarousel(login) {
  const carousel = login.querySelector('.login-preview');
  const controls = carousel.querySelector('.login-preview-controls');
  const track = carousel.querySelector('.login-preview-slides');
  const slides = Array.from(track.children);
  const dots = Array.from(controls.querySelectorAll('[data-preview-index]'));
  const rotation = $('#preview-rotation');
  const rotationDelay = 3500;
  let currentSlide = 0;
  let timer;
  let autoplay = !reduceMotion.matches;
  let hovered = false;

  function showSlide(index) {
    const nextSlide = (index + slides.length) % slides.length;
    if (currentSlide === nextSlide) return;
    slides[currentSlide].inert = true;
    dots[currentSlide].removeAttribute('aria-current');
    slides[nextSlide].inert = false;
    dots[nextSlide].setAttribute('aria-current', 'true');
    currentSlide = nextSlide;
  }

  function syncRotation() {
    clearInterval(timer);
    const rotating = autoplay && !hovered && !login.hidden && !document.hidden;
    track.setAttribute('aria-live', rotating ? 'off' : 'polite');
    const label = autoplay ? 'Pause carousel' : 'Play carousel';
    rotation.setAttribute('aria-label', label);
    rotation.title = label;
    rotation.querySelector('[data-pause-icon]').hidden = !autoplay;
    rotation.querySelector('[data-play-icon]').hidden = autoplay;
    if (rotating) timer = setInterval(() => showSlide(currentSlide + 1), rotationDelay);
  }

  function selectSlide(index) {
    autoplay = false;
    syncRotation();
    showSlide(index);
  }

  $('#preview-previous').addEventListener('click', () => selectSlide(currentSlide - 1));
  $('#preview-next').addEventListener('click', () => selectSlide(currentSlide + 1));
  for (const dot of dots) {
    dot.addEventListener('click', () => selectSlide(Number(dot.dataset.previewIndex)));
  }
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      selectSlide(currentSlide + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  carousel.addEventListener('focusin', event => {
    if (event.target === rotation || !autoplay) return;
    autoplay = false;
    syncRotation();
  });
  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    syncRotation();
  });
  carousel.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    syncRotation();
  });
  rotation.addEventListener('click', () => {
    autoplay = !autoplay;
    hovered = false;
    syncRotation();
  });
  reduceMotion.addEventListener('change', event => {
    if (event.matches) {
      autoplay = false;
      syncRotation();
    }
  });
  document.addEventListener('visibilitychange', syncRotation);
  rotation.hidden = false;
  controls.hidden = false;
  return syncRotation;
}

const dashboard = $('#reading-dashboard');
const checkInPanel = $('#reader-check-ins');
const checkInPrefix = 'check-in:';
const checkInDateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });
const checkInMonthFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
let checkInTimer;

function renderCheckIns(now) {
  if (!checkInPanel) return;
  const { days, streak, todayKey } = checkInCalendar(now, day => read(checkInPrefix + day, false) === true);
  const list = $('#check-in-days');
  const monthStart = days[0].date;
  $('#check-in-streak').textContent = `${streak} ${streak === 1 ? 'day' : 'days'}`;
  $('#check-in-month').textContent = checkInMonthFormat.format(monthStart);
  list.style.setProperty('--check-in-first-column', String((monthStart.getUTCDay() + 6) % 7 + 1));
  list.replaceChildren(...days.map(({ date, key: day, checkedIn }) => {
    const dot = element('li', '', 'check-in-dot');
    const upcoming = day > todayKey;
    const status = upcoming ? 'Upcoming' : checkedIn ? 'Checked in' : 'No check-in';
    const label = `${checkInDateFormat.format(date)} · ${status}`;
    dot.title = label;
    dot.append(element('span', label, 'sr-only'));
    dot.toggleAttribute('data-checked-in', checkedIn);
    dot.toggleAttribute('data-upcoming', upcoming);
    if (day === todayKey) dot.setAttribute('aria-current', 'date');
    return dot;
  }));
  checkInPanel.hidden = false;
}

function syncReaderCheckIn() {
  clearTimeout(checkInTimer);
  if (document.visibilityState === 'hidden' || (dashboard ? dashboard.hidden : !$('[data-article]'))) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  const storageName = checkInPrefix + checkInDayKey(now);
  if (read(storageName, false) !== true) store(storageName, true);
  renderCheckIns(now);

  const midnight = new Date(year, month, date + 1);
  checkInTimer = setTimeout(syncReaderCheckIn, midnight - now + 50);
}

document.addEventListener('visibilitychange', syncReaderCheckIn);
addEventListener('pageshow', syncReaderCheckIn);
if (dashboard) {
  const login = $('#demo-login');
  const loginUsername = $('#demo-username');
  const authForm = $('#reader-auth-form');
  const password = $('#reader-password');
  const authSubmit = $('#reader-auth-submit');
  const authSwitch = $('#reader-auth-switch');
  const authError = $('#reader-auth-error');
  const demoAccount = $('#demo-account');
  const signOut = $('#demo-sign-out');
  const validUsername = new RegExp(`^(?:${loginUsername.pattern})$`, 'u');
  const syncCarouselRotation = setupLoginCarousel(login);
  let authAction = 'signin';

  function showDashboard(active) {
    login.hidden = active;
    dashboard.hidden = !active;
    document.documentElement.dataset.journalView = active ? 'feed' : 'login';
    document.documentElement.dataset.dashboardPage = dashboardPages[location.hash] || 'feed';
    if (!active) loginUsername.value = reader();
    syncCarouselRotation();
    syncReaderCheckIn();
  }

  function enterJournal(name) {
    if (!store('reader', name) || !store('demo-session', true)) return;
    transitionSession(() => {
      updateProfileLabel();
      showDashboard(true);
      const anchor = document.getElementById(location.hash.slice(1));
      if (anchor && dashboard.contains(anchor)) anchor.scrollIntoView();
      else {
        $('#reading-room').scrollIntoView();
        $('#room-title').focus({ preventScroll: true });
      }
    });
  }

  authSwitch.addEventListener('click', () => {
    const signingUp = authAction === 'signin';
    authAction = signingUp ? 'signup' : 'signin';
    $('#reader-auth-heading').textContent = signingUp ? 'Join' : 'Sign in to';
    authSubmit.querySelector('span').textContent = signingUp ? 'Create account' : 'Sign in';
    authSwitch.textContent = signingUp ? 'Back to sign in' : 'Create an account';
    $('#reader-password-help').hidden = !signingUp;
    password.autocomplete = signingUp ? 'new-password' : 'current-password';
    if (signingUp) {
      password.minLength = 15;
      password.maxLength = 256;
    } else {
      password.removeAttribute('minlength');
      password.removeAttribute('maxlength');
    }
    password.value = '';
    authError.hidden = true;
    loginUsername.focus();
  });
  authForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (authSubmit.disabled) return;
    authError.hidden = true;
    authSubmit.disabled = authSwitch.disabled = demoAccount.disabled = true;
    try {
      await requestReaderAuth({ action: authAction, username: loginUsername.value, password: password.value });
      password.value = '';
      history.replaceState(null, '', '/#reading-room');
      location.reload();
    } catch (error) {
      authError.textContent = error instanceof SyntaxError || error instanceof TypeError
        ? 'Could not reach the journal. Try again.'
        : error.message;
      authError.hidden = false;
      authSubmit.disabled = authSwitch.disabled = demoAccount.disabled = false;
    }
  });
  demoAccount.addEventListener('click', () => {
    const existing = reader();
    enterJournal(validUsername.test(existing) ? existing : 'demoreader');
  });
  signOut.addEventListener('click', () => {
    if (accountReader) {
      void signOutReader(signOut);
      return;
    }
    if (!store('demo-session', false)) return;
    transitionSession(() => {
      history.replaceState(null, '', location.pathname + location.search);
      showDashboard(false);
      window.scrollTo(0, 0);
      loginUsername.focus();
    });
  });
  const wantsDashboard = () => Boolean(accountReader) || feedFragments.includes(location.hash)
    || (location.hash !== '#sign-in' && read('demo-session', false) === true);
  const navLinks = dashboard.querySelectorAll('[data-dashboard-link]');
  function syncDashboardLocation(initial = false) {
    const active = wantsDashboard();
    const page = dashboardPages[location.hash] || 'feed';
    const pageChanged = document.documentElement.dataset.dashboardPage !== page;
    const visibilityChanged = active === dashboard.hidden;
    document.documentElement.dataset.dashboardPage = page;
    for (const link of navLinks) {
      if (link.dataset.dashboardLink === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (initial || visibilityChanged) showDashboard(active);
    if (active && !initial && (pageChanged || visibilityChanged)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }
  syncDashboardLocation(true);
  addEventListener('hashchange', () => syncDashboardLocation());
  addEventListener('pageshow', event => {
    if (event.persisted) syncDashboardLocation();
  });

  const storyGrid = $('#story-grid');
  const template = storyGrid.firstElementChild;
  for (const story of [...published()].reverse()) {
    const card = template.cloneNode(true);
    card.dataset.storyTopic = story.topic;
    const [category, readingTime] = card.querySelector('.feed-meta').children;
    category.textContent = story.topic;
    category.dataset.tone = story.topic.toLowerCase();
    readingTime.textContent = 'Local preview';
    card.querySelector('.feed-date')?.remove();
    const title = card.querySelector('h3 a');
    title.textContent = story.title;
    title.href = storyLink(story);
    card.querySelector('.feed-copy p').textContent = story.description;
    const thumbnail = card.querySelector('.feed-thumbnail');
    thumbnail.href = storyLink(story);
    thumbnail.setAttribute('aria-label', `Read ${story.title}`);
    thumbnail.querySelector('img').alt = '';
    card.querySelector('[data-bookmark]').dataset.bookmark = story.slug;
    const preview = card.querySelector('[data-story-preview]');
    preview.dataset.storyPreview = story.slug;
    preview.setAttribute('aria-label', `Preview ${story.title}`);
    card.querySelector('[data-opinion]').dataset.opinion = story.slug;
    card.querySelector('[data-opinion-ballot]').dataset.opinionBallot = story.slug;
    storyGrid.prepend(card);
  }
  setupStoryPreviews(storyGrid);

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
  let filterAnimation;
  for (const button of filters) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      filterStories(button.dataset.filter);
      if (reduceMotion.matches) return;
      filterAnimation?.cancel();
      filterAnimation = storyGrid.animate(
        [{ opacity: .45, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 210, easing: 'cubic-bezier(.22, .78, .28, 1)' },
      );
    });
  }
}

function syncBookmarks() {
  const saved = read('bookmarks', []);
  const available = new Map(allStories().map(story => [story.slug, story]));
  for (const button of document.querySelectorAll('[data-bookmark]')) {
    const story = available.get(button.dataset.bookmark);
    if (!story) continue;
    button.setAttribute('aria-pressed', String(saved.includes(story.slug)));
    button.setAttribute('aria-label', `Bookmark ${story.title}`);
  }
  const list = $('#bookmark-list');
  if (!list) return;
  const items = saved.map(slug => available.get(slug)).filter(Boolean).map(story => {
    const item = element('li');
    const link = element('a');
    link.href = storyLink(story);
    link.append(element('strong', story.title), element('small', story.topic));
    item.append(link);
    return item;
  });
  const previewLimit = 3;
  const showFullList = items.length > previewLimit;
  list.replaceChildren(...items.slice(0, previewLimit));
  list.hidden = !items.length;
  $('#bookmark-empty').hidden = Boolean(items.length);
  $('#bookmark-count').textContent = items.length;
  $('#all-bookmarks-link').hidden = !showFullList;
  $('#full-bookmarks-empty').hidden = Boolean(items.length);
  $('#full-bookmark-list').replaceChildren(...items.map(item => item.cloneNode(true)));
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-bookmark]');
  const slug = button?.dataset.bookmark;
  if (!slug) return;
  const saved = read('bookmarks', []);
  const alreadySaved = saved.includes(slug);
  const next = alreadySaved ? saved.filter(value => value !== slug) : [slug, ...saved];
  if (!store('bookmarks', next)) return;
  syncBookmarks();
  announce(alreadySaved ? 'Bookmark removed.' : 'Story bookmarked.');
});

function setupDiscussion(story) {
  $('.article-actions [data-bookmark]').dataset.bookmark = story.slug;
  const part = partName => `${partName}:${story.slug}`;
  const format = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });
  const list = $('#comment-list');
  const count = $('#comment-count');
  const scrollButton = $('#comment-scroll');
  const scrollLabel = scrollButton.querySelector('span');
  const visibleCommentLimit = 4;

  function updateScrollButton() {
    const hasMore = list.scrollHeight - list.clientHeight - list.scrollTop > 1;
    scrollButton.setAttribute('aria-disabled', String(!hasMore));
    const label = hasMore ? 'More comments' : 'End of comments';
    if (scrollLabel.textContent !== label) scrollLabel.textContent = label;
  }

  function sizeCommentWindow() {
    const lastVisible = list.children[visibleCommentLimit - 1];
    if (!list.hasAttribute('data-scrollable') || !lastVisible) return;
    const listTop = list.getBoundingClientRect().top;
    const height = lastVisible.getBoundingClientRect().bottom - listTop + list.scrollTop;
    list.style.setProperty('--comment-window-height', `${height}px`);
    updateScrollButton();
  }

  const commentResize = new ResizeObserver(sizeCommentWindow);
  list.addEventListener('scroll', updateScrollButton, { passive: true });
  scrollButton.addEventListener('click', () => {
    if (scrollButton.getAttribute('aria-disabled') === 'true') return;
    list.scrollBy({ top: list.clientHeight, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
  });

  function renderComments() {
    const comments = read(part('comments'), []);
    $('#comment-empty').hidden = comments.length > 0;
    count.hidden = comments.length === 0;
    count.textContent = `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`;
    commentResize.disconnect();
    list.replaceChildren(...comments.map(comment => {
      const item = element('li');
      const avatar = element('span', comment.username.slice(0, 1).toUpperCase(), 'comment-avatar');
      avatar.setAttribute('aria-hidden', 'true');
      const entry = element('div', '', 'comment-entry');
      const meta = element('div', '', 'comment-meta');
      const time = element('time', format.format(new Date(comment.date)));
      time.dateTime = comment.date;
      meta.append(element('strong', `@${comment.username}`), time);
      entry.append(meta, element('p', comment.body));
      item.append(avatar, entry);
      return item;
    }));
    const scrollable = comments.length > visibleCommentLimit;
    list.toggleAttribute('data-scrollable', scrollable);
    scrollButton.hidden = !scrollable;
    if (scrollable) {
      list.tabIndex = 0;
      list.setAttribute('aria-label', 'Story comments');
      sizeCommentWindow();
      for (const item of Array.from(list.children).slice(0, visibleCommentLimit)) commentResize.observe(item);
    } else {
      list.removeAttribute('tabindex');
      list.removeAttribute('aria-label');
      list.style.removeProperty('--comment-window-height');
    }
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
      list.scrollTop = list.scrollHeight;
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
if (article) {
  syncReaderCheckIn();
  setupDiscussion(stories.find(story => story.slug === article.dataset.article));
  const progress = article.querySelector('[data-reading-progress]');
  const body = article.querySelector('.article-body');
  let pendingFrame;
  function updateProgress() {
    if (pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      const { top, height } = body.getBoundingClientRect();
      const start = innerHeight * .45;
      const travel = Math.max(height - innerHeight * .25, 1);
      const fraction = Math.max(0, Math.min(1, (start - top) / travel));
      progress.style.setProperty('--reading-progress', fraction);
      pendingFrame = undefined;
    });
  }
  addEventListener('scroll', updateProgress, { passive: true });
  addEventListener('resize', updateProgress);
  updateProgress();
}

const preview = $('#preview-story');
if (preview) {
  const slug = new URLSearchParams(location.search).get('story');
  const draft = published().find(story => story.slug === slug);
  const header = element('header', '', 'article-heading');
  if (draft) {
    document.title = `${draft.title} | ${siteName} local preview`;
    header.append(element('h1', draft.title), element('p', draft.description), element('span', draft.topic, 'topic-label'));
    const body = element('div', '', 'article-body reading-column mx-auto max-w-[680px]');
    body.append(element('p', 'Local preview. This story is available in this browser.', 'notice'));
    for (const paragraph of draft.body.split(/\n\s*\n/)) body.append(element('p', paragraph));
    const opinion = $('#local-story-opinion');
    opinion.querySelector('[data-opinion]').dataset.opinion = draft.slug;
    opinion.querySelector('[data-opinion-ballot]').dataset.opinionBallot = draft.slug;
    opinion.hidden = false;
    preview.append(header, opinion, body);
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

setupOpinions({ read, store, asReader });
syncBookmarks();
addEventListener('storage', event => {
  if (event.key === key('reader')) updateProfileLabel();
  if (event.key === key('bookmarks')) syncBookmarks();
  if (checkInPanel && event.key?.startsWith(key(checkInPrefix))) renderCheckIns(new Date());
});
