import { notFound } from 'next/navigation';
import SiteFrame from '../../../components/site-frame.jsx';
import Discussion from '../../../components/discussion.jsx';
import StoryOpinion from '../../../components/story-opinion.jsx';
import { Icon, StoryImage, Topic } from '../../../components/journal-ui.jsx';
import { stories } from '../../../stories.mjs';
import { storyPath } from '../../../lib/journal.mjs';
import { journalMetadata } from '../../../lib/metadata.mjs';

const formatDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const dynamicParams = false;

export function generateStaticParams() {
  return stories.map(({ slug }) => ({ slug }));
}

async function getStory(params) {
  const { slug } = await params;
  const story = stories.find(item => item.slug === slug);
  if (!story) notFound();
  return story;
}

export async function generateMetadata({ params }) {
  const story = await getStory(params);
  return journalMetadata({ path: storyPath(story), story });
}

function StoryMeta({ story }) {
  return <div className="story-meta"><span>{story.author}</span><span className="meta-dot" /><time dateTime={story.date}>{formatDate.format(new Date(story.date))}</time><span className="meta-dot" /><span>{story.minutes} min read</span></div>;
}

export default async function StoryPage({ params }) {
  const story = await getStory(params);
  return (
    <SiteFrame>
      <main id="main" className="frame article-page" data-article={story.slug}>
          <a className="text-link back-link" href="/#stories"><Icon name="back" /> All stories</a>
          <article>
            <header className="article-heading">
              <h1>{story.title}</h1>
              <p>{story.description}</p>
              <div className="article-byline"><Topic topic={story.topic} /><StoryMeta story={story} /></div>
            </header>
            <div className="article-opinion"><StoryOpinion slug={story.slug} variant="article" /></div>
            <div className="article-cover"><StoryImage story={story} eager /></div>
            <div className="article-body reading-column mx-auto max-w-[680px]">
              {story.body.map(([heading, ...paragraphs]) => (
                <section key={heading}><h2>{heading}</h2>{paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>
              ))}
            </div>
          </article>
          <Discussion />
        </main>
    </SiteFrame>
  );
}
