import { BookmarkButton, Icon } from './journal-ui.jsx';

export default function Discussion() {
  return (
    <div className="reading-column mx-auto max-w-[680px] discussion">
      <div className="article-actions">
        <a className="button quiet" href="#comments"><Icon name="message" /> Comments</a>
        <BookmarkButton />
        <button id="share-story" className="button quiet" type="button"><Icon name="share" /> Share</button>
      </div>
      <section id="comments" className="comment-section" aria-labelledby="comments-heading">
        <header className="comment-heading">
          <h2 id="comments-heading">In the comments</h2>
          <span id="comment-count" hidden></span>
        </header>
        <div className="comment-thread">
          <p id="comment-empty">Be the first to leave a comment.</p>
          <ul id="comment-list" className="comment-list m-0 list-none p-0" role="list"></ul>
          <button id="comment-scroll" className="button comment-scroll" type="button" aria-controls="comment-list" hidden>
            <span>More comments</span><Icon name="chevronDown" />
          </button>
        </div>
        <form id="comment-form" className="stack comment-composer">
          <label htmlFor="comment">Your comment</label>
          <textarea id="comment" name="comment" rows="3" required maxLength="1200" placeholder="What stayed with you?"></textarea>
          <button className="button primary" type="submit">Post comment <Icon name="arrow" /></button>
        </form>
      </section>
    </div>
  );
}
