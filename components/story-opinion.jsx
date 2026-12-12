import { opinionFill, opinionSource, opinionSummary, storyOpinion } from '../lib/story-opinions.mjs';

export default function StoryOpinion({ slug = '', variant = 'feed' }) {
  const opinion = storyOpinion(slug);
  const compact = variant === 'preview';
  const detailsId = `opinion-${variant}-${slug || 'current'}`;

  return (
    <div className="story-opinion" data-opinion={slug} data-opinion-variant={variant}>
      <div className="opinion-inspector" data-opinion-inspector>
        <button
          type="button"
          className="opinion-meter"
          data-opinion-meter
          aria-label={`Reader opinion: ${opinionSummary(opinion)}`}
          aria-expanded="false"
          aria-controls={detailsId}
        >
          <span
            className="opinion-mark"
            data-opinion-mark
            aria-hidden="true"
            style={{ '--opinion-fill': opinionFill(opinion, compact) }}
          />
          {!compact && <span data-opinion-summary>{opinionSummary(opinion)}</span>}
          {!compact && <span className="opinion-sample" data-opinion-sample hidden={!opinion.sample}>Demo</span>}
        </button>
        <div className="opinion-breakdown" data-opinion-details id={detailsId} hidden>
          <dl>
            <div><dt><span className="opinion-dot" />Agree</dt><dd data-agree-detail>{opinion.agreePercent}%</dd></div>
            <div><dt><span className="opinion-dot opinion-dot-disagree" />Disagree</dt><dd data-disagree-detail>{opinion.disagreePercent}%</dd></div>
          </dl>
          <small data-opinion-source>{opinionSource(opinion)}</small>
        </div>
      </div>
      {!compact && (
        <div className="opinion-votes" role="group" aria-label="Vote on this story">
          <button type="button" data-opinion-vote="agree" aria-pressed="false">Agree</button>
          <button type="button" data-opinion-vote="disagree" aria-pressed="false">Disagree</button>
        </div>
      )}
    </div>
  );
}
