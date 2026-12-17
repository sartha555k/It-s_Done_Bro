import { Brand, Icon } from './journal-ui.jsx';
import JournalInteractions from './journal-interactions.jsx';
import { usernamePattern } from '../lib/journal.mjs';

export default function SiteFrame({ children, active, homePage = false }) {
  return (
    <div className="site-shell" data-home-page={homePage ? '' : undefined}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="frame header-inner">
          <Brand />
          <nav aria-label="Main navigation">
            <a href="/" aria-current={active === "journal" ? "page" : undefined}>Journal</a>
            <a href="/about/" aria-current={active === "about" ? "page" : undefined}>About</a>
          </nav>
          <div className="header-actions">
            <button className="icon-button" type="button" id="open-search" aria-label="Search stories"><Icon name="search" /><span className="dashboard-search-label hidden">Search stories</span></button>
            <button className="button reader-button" type="button" id="open-profile" data-open-profile><Icon name="user" /><span>Reader profile</span></button>
          </div>
        </div>
      </header>
      {children}
      <footer className="footer frame">
        <div><Brand /><p>An independent journal.</p></div>
        <nav aria-label="Footer navigation"><a href="/#stories">All stories</a><a href="/about/">About</a><a href="/studio/">Writer access <Icon name="diagonal" /></a></nav>
      </footer>
      <dialog id="search-dialog" aria-labelledby="search-heading">
        <div className="dialog-top"><h2 id="search-heading">Search stories</h2><button className="icon-button" data-close aria-label="Close search"><Icon name="close" /></button></div>
        <input type="search" id="story-search" aria-label="Search by title or topic" placeholder="Search by title or topic" autoComplete="off" />
        <div id="search-results" className="search-results"></div>
      </dialog>
      <dialog id="profile-dialog" aria-labelledby="profile-heading">
        <div className="dialog-top"><h2 id="profile-heading">Reader profile</h2><button className="icon-button" data-close aria-label="Close profile"><Icon name="close" /></button></div>
        <div id="reader-account-profile" className="stack" hidden>
          <p id="reader-account-name"></p>
          <button className="button quiet" type="button" data-account-sign-out>Sign out <Icon name="exit" /></button>
        </div>
        <form id="profile-form" className="stack">
          <p>Choose a local username to react and join the conversation.</p>
          <label htmlFor="username">Username</label>
          <input id="username" name="username" required pattern={usernamePattern} title="Use 3–24 letters only." autoComplete="nickname" aria-describedby="username-help" />
          <small id="username-help">Use 3–24 letters only. Saved on this device.</small>
          <button className="button primary" type="submit">Save profile <Icon name="arrow" /></button>
          <a className="text-link" href="/#sign-in">Sign in or create an account <Icon name="arrow" /></a>
        </form>
      </dialog>
      <dialog id="share-dialog" aria-labelledby="share-heading">
        <div className="dialog-top"><h2 id="share-heading">Share this story</h2><button className="icon-button" data-close aria-label="Close sharing"><Icon name="close" /></button></div>
        <img id="share-image" alt="" />
        <div className="mt-[15px] flex flex-wrap gap-[7px]">
          <button id="copy-link" className="button primary" type="button">Copy link</button>
          <a id="download-card" className="button quiet" download>Download image</a>
        </div>
      </dialog>
      <div id="announcement" role="status" className="toast" hidden></div>
      <JournalInteractions />
    </div>
  );
}
