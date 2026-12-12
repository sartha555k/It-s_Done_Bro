import { BookmarkButton, Icon } from './journal-ui.jsx';

export default function Discussion() {
  return (
    <div className="reading-column mx-auto max-w-[680px] discussion">
      <div className="article-actions">
        <button className="button quiet" id="react" type="button" aria-pressed="false"><Icon name="heart" /> <span>Like</span></button>
        <a className="button quiet" href="#comments"><Icon name="message" /> Comments</a>
        <BookmarkButton />
        <button id="share-story" className="button quiet" type="button"><Icon name="share" /> Share</button>
      </div>
      <section id="comments" aria-labelledby="comments-heading">
        <h2 id="comments-heading">In the comments</h2>
        <p id="comment-empty">Be the first to leave a comment.</p>
        <ul id="comment-list" className="comment-list m-0 list-none p-0"></ul>
        <form id="comment-form" className="stack">
          <label htmlFor="comment">Your comment</label>
          <textarea id="comment" name="comment" rows="3" required maxLength="1200" placeholder="What stayed with you?"></textarea>
          <button className="button primary" type="submit">Post comment <Icon name="arrow" /></button>
        </form>
      </section>
    </div>
  );
}
