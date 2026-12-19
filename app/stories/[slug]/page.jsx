import { notFound } from 'next/navigation';
import SiteFrame from '../../../components/site-frame.jsx';
import Discussion from '../../../components/discussion.jsx';
import StoryOpinion from '../../../components/story-opinion.jsx';
import { Icon, StoryDate, StoryImage, Topic } from '../../../components/journal-ui.jsx';
import { listJournalStories } from '../../../lib/journal-studio.mjs';
import { storyPath } from '../../../lib/journal.mjs';
import { journalMetadata } from '../../../lib/metadata.mjs';

async function getStory(params, stories) {
  const { slug } = await params;
  const story = stories.find(item => item.slug === slug);
  if (!story) notFound();
  return story;
}

export async function generateMetadata({ params }) {
  const story = await getStory(params, await listJournalStories());
  return journalMetadata({ path: storyPath(story), story });
}

function StoryMeta({ story }) {
  return <div className="story-meta"><span>{story.author}</span><span className="meta-dot" /><StoryDate date={story.date} /><span className="meta-dot" /><span>{story.minutes} min read</span></div>;
}

export default async function StoryPage({ params }) {
  const stories = await listJournalStories();
  const story = await getStory(params, stories);
  const hasContents = story.body.some(([heading]) => Boolean(heading));
  const position = stories.indexOf(story);
  const previous = stories[position - 1];
  const next = stories[position + 1];
  return (
    <SiteFrame>
      <main id="main" className="frame article-page" data-article={story.slug}>
          <span className="reading-progress" data-reading-progress aria-hidden="true" />
          <a className="text-link back-link" href="/#stories"><Icon name="back" /> All stories</a>
          <article>
            <header className="article-heading">
              <h1>{story.title}</h1>
              <p>{story.description}</p>
              <div className="article-details">
                <div className="article-byline"><Topic topic={story.topic} /><StoryMeta story={story} /></div>
                <div className="article-opinion"><StoryOpinion slug={story.slug} variant="article" /></div>
              </div>
            </header>
            <div className="article-cover"><StoryImage story={story} eager /></div>
            <div className="article-reading">
              {hasContents && <nav className="article-contents" aria-labelledby="article-contents-title">
                <h2 id="article-contents-title">In this story</h2>
                <ul>
                  {story.body.map(([heading], index) => (
                    heading && <li key={heading}><a href={`#section-${index + 1}`}>{heading}</a></li>
                  ))}
                </ul>
              </nav>}
              <div className="article-body">
                {story.body.map(([heading, ...paragraphs], index) => (
                  <section key={heading} id={`section-${index + 1}`}>
                    {heading && <h2>{heading}</h2>}
                    {paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
                  </section>
                ))}
              </div>
            </div>
          </article>
          <nav className="story-navigation reading-column mx-auto max-w-[680px]" aria-label="Browse stories">
            {previous && (
              <a href={storyPath(previous)} rel="prev">
                <span><Icon name="back" /> Previous story</span>
                <strong>{previous.title}</strong>
              </a>
            )}
            {next && (
              <a className="next-story" href={storyPath(next)} rel="next">
                <span>Next story <Icon name="arrow" /></span>
                <strong>{next.title}</strong>
              </a>
            )}
          </nav>
          <Discussion />
        </main>
    </SiteFrame>
  );
}
