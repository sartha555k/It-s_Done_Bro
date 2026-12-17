import SiteFrame from '../components/site-frame.jsx';
import StoryOpinion, { OpinionVotes } from '../components/story-opinion.jsx';
import { BookmarkButton, Brand, Icon, StoryDate, StoryImage, Topic } from '../components/journal-ui.jsx';
import { stories, topics } from '../stories.mjs';
import { storyPath, usernamePattern } from '../lib/journal.mjs';
import { journalMetadata } from '../lib/metadata.mjs';

export const metadata = journalMetadata();
const featured = stories[0];

function StoryCard({ story, preview = false }) {
  return (
    <article className="feed-card" data-story-topic={story.topic}>
      <div className="feed-copy min-w-0">
        <div className="feed-meta">
          <Topic topic={story.topic} />
          <span>{story.minutes} min read</span>
          <StoryOpinion slug={story.slug} variant={preview ? 'carousel' : 'feed'} />
          {!preview && <StoryDate date={story.date} className="feed-date" />}
        </div>
        <h3><a href={storyPath(story)}>{story.title}</a></h3>
        <p>{story.description}</p>
      </div>
      <a className="feed-thumbnail" href={storyPath(story)} aria-label={`Read ${story.title}`}><StoryImage story={story} /></a>
      {!preview && <div className="feed-card-actions">
        <BookmarkButton slug={story.slug} />
        <button type="button" className="icon-button story-preview-button" data-story-preview={story.slug} aria-label={`Preview ${story.title}`} aria-haspopup="dialog" aria-expanded="false" aria-controls="story-preview-popover"><Icon name="eye" /></button>
      </div>}
      {!preview && <OpinionVotes slug={story.slug} />}
    </article>
  );
}

function Login() {
  return (
    <section className="login-page" id="demo-login" aria-labelledby="login-title">
      <div className="login-form-side">
        <Brand />
        <div className="login-copy">
          <div className="login-intro">
            <h1 id="login-title"><span id="reader-auth-heading">Sign in to</span><br />the journal<span>.</span></h1>
            <div className="login-owl" aria-hidden="true">
              <div className="login-owl-face">
                <span className="login-owl-eye"><span className="login-owl-pupil"></span></span>
                <span className="login-owl-eye"><span className="login-owl-pupil"></span></span>
                <span className="login-owl-beak"></span>
              </div>
              <span className="login-owl-book"></span>
            </div>
          </div>
          <form id="reader-auth-form" className="stack" method="post" action="/api/reader-auth/">
            <label htmlFor="demo-username">Username</label>
            <input id="demo-username" name="username" required pattern={usernamePattern} title="Use 3–24 letters only." autoComplete="username" />
            <label htmlFor="reader-password">Password</label>
            <input id="reader-password" name="password" type="password" required autoComplete="current-password" aria-describedby="reader-password-help" />
            <small id="reader-password-help" hidden>Use 15–128 characters.</small>
            <p id="reader-auth-error" role="alert" hidden></p>
            <button className="button primary" type="submit" id="reader-auth-submit"><span>Sign in</span><Icon name="arrow" /></button>
          </form>
          <div className="reader-auth-links">
            <button className="button quiet" type="button" id="reader-auth-switch">Create an account</button>
            <button className="button quiet" type="button" id="demo-account">Try the demo</button>
          </div>
          <noscript><p>Enable JavaScript to sign in or create an account.</p></noscript>
        </div>
        <p className="login-caption">An independent journal.</p>
      </div>
      <section className="login-preview" aria-roledescription="carousel" aria-labelledby="login-preview-title">
        <div className="login-preview-heading">
          <h2 id="login-preview-title">From the journal</h2>
          <button type="button" className="icon-button" id="preview-rotation" aria-label="Pause carousel" hidden>
            <span data-pause-icon><Icon name="pause" /></span><span data-play-icon hidden><Icon name="play" /></span>
          </button>
        </div>
        <div className="login-preview-slides grid" aria-live="off" aria-atomic="true">
          {stories.map((story, index) => (
          <div className="login-preview-slide" role="group" aria-roledescription="slide" key={story.slug} aria-label={`${index + 1} of ${stories.length}`} inert={index > 0}>
            <StoryCard story={story} preview />
          </div>))}
        </div>
        <div className="login-preview-controls" role="group" aria-label="Preview controls" hidden>
          <button type="button" className="icon-button" id="preview-previous" aria-label="Previous story"><Icon name="back" /></button>
          <div className="preview-dots flex items-center justify-center">
            {stories.map((story, index) => (
              <button type="button" key={story.slug} data-preview-index={index} aria-label={`Preview ${story.title}`} aria-current={index === 0 ? 'true' : undefined} />
            ))}
          </div>
          <button type="button" className="icon-button" id="preview-next" aria-label="Next story"><Icon name="arrow" /></button>
        </div>
      </section>
    </section>
  );
}

export default function HomePage() {
  return (
    <SiteFrame active="journal" homePage>
      <main id="main">
        <Login />
        <div className="frame dashboard" id="reading-dashboard">
          <aside className="left-sidebar" aria-label="Reading room navigation">
            <button className="sidebar-profile" type="button" data-open-profile>
              <span className="profile-avatar" data-avatar aria-hidden="true"></span>
              <span className="sidebar-identity min-w-0"><strong data-profile-name></strong><small>Reader profile</small></span>
              <Icon name="diagonal" />
            </button>
            <nav className="dashboard-nav" aria-label="Reading room">
              <a href="#reading-room" className="dashboard-nav-active"><Icon name="grid" /> Feed</a>
              <a href="#bookmarks"><Icon name="bookmark" /> Bookmarks</a>
              <a href="/about/"><Icon name="book" /> About</a>
            </nav>
            <button type="button" className="sign-out" id="demo-sign-out"><Icon name="exit" /> Sign out</button>
          </aside>

          <div className="dashboard-workspace">
            <div className="dashboard-feed" role="region" aria-label="Story feed" tabIndex="0">
              <section id="reading-room" className="dashboard-hero" aria-labelledby="room-title">
                <div className="hero-copy">
                  <h1 id="room-title" tabIndex="-1">The reading room<span>.</span></h1>
                  <p>Personal essays on building, design, and everyday life.</p>
                  <a className="hero-link" href={storyPath(featured)} aria-label={`Read featured story: ${featured.title}`}>
                    <span>{featured.title}</span><Icon name="diagonal" />
                  </a>
                </div>
                <div className="hero-art relative overflow-hidden"><StoryImage story={featured} /></div>
              </section>
              <section id="stories" className="mt-6" aria-labelledby="latest-heading">
                <div className="feed-heading">
                  <h2 id="latest-heading">Latest stories</h2>
                  <div className="filters" aria-label="Filter stories by topic" role="group">{['All', ...topics].map(topic => <button type="button" key={topic} data-filter={topic} aria-pressed={topic === 'All'}>{topic}</button>)}</div>
                </div>
                <div className="grid" id="story-grid">{stories.map(story => <StoryCard key={story.slug} story={story} />)}</div>
                <p id="filter-empty" hidden>There are no stories in this topic yet.</p>
              </section>
              <section className="mt-5" id="all-bookmarks" aria-labelledby="all-bookmarks-title" hidden>
                <h2 className="text-3xl" id="all-bookmarks-title">All bookmarks</h2>
                <ul id="full-bookmark-list" className="bookmark-list"></ul>
              </section>
              <footer className="feed-footer">
                <a className="text-link" href="/studio/">Writer access <Icon name="diagonal" /></a>
              </footer>
            </div>

            <aside className="right-sidebar" aria-label="Profile and bookmarks">
              <section className="side-panel reader-panel" aria-labelledby="reader-title">
                <h2 id="reader-title">Your profile</h2>
                <div className="reader-identity">
                  <span className="profile-avatar" data-avatar aria-hidden="true"></span>
                  <div><strong data-profile-name></strong><small>Reader</small></div>
                </div>
                <button className="button quiet" type="button" data-open-profile>Edit profile <Icon name="diagonal" /></button>
                <a className="text-link reader-account-link" href="/#sign-in">Sign in or create an account <Icon name="arrow" /></a>
                <section className="reader-check-ins" id="reader-check-ins" aria-labelledby="check-in-title" hidden>
                  <div className="check-in-heading">
                    <h3 id="check-in-title">Check-in streak</h3>
                    <span id="check-in-streak"></span>
                  </div>
                  <div className="check-in-weekdays" aria-hidden="true">
                    <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                  </div>
                  <ol id="check-in-days" className="check-in-days" aria-labelledby="check-in-month" role="list"></ol>
                  <small id="check-in-month"></small>
                </section>
              </section>
              <section className="side-panel bookmark-panel" id="bookmarks" aria-labelledby="bookmarks-title">
                <div className="flex items-center justify-between gap-2.5"><h2 id="bookmarks-title">Bookmarks</h2><span className="bookmark-count" id="bookmark-count">0</span></div>
                <div className="bookmark-empty" id="bookmark-empty">
                  <Icon name="bookmark" />
                  <p>Save a story to read it later.</p>
                </div>
                <ul id="bookmark-list" className="bookmark-list" hidden></ul>
                <a className="text-link mt-2" href="#all-bookmarks" id="all-bookmarks-link" hidden>View all bookmarks <Icon name="arrow" /></a>
              </section>
            </aside>
          </div>
        </div>
        <div id="story-preview-popover" role="dialog" aria-labelledby="quick-preview-title" hidden>
          <div className="quick-preview-panel">
            <img id="quick-preview-cover" width="1440" height="900" alt="" hidden />
            <div className="feed-meta mb-1">
              <span className="topic-label" id="quick-preview-topic"></span>
              <span id="quick-preview-time"></span>
              <StoryOpinion variant="preview" />
            </div>
            <h2 id="quick-preview-title"></h2>
            <p id="quick-preview-excerpt"></p>
            <a className="text-link" id="quick-preview-link">Read full article <Icon name="arrow" /></a>
          </div>
        </div>
      </main>
    </SiteFrame>
  );
}
