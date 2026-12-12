const sampleVotes = {
  'the-work-before-the-work': { agree: 10, disagree: 5 },
  'a-case-for-keeping-notes': { agree: 7, disagree: 6 },
  'the-beauty-of-constraints': { agree: 9, disagree: 12 },
  'taking-the-long-way-home': { agree: 12, disagree: 4 },
};

export function storyOpinion(slug, vote = 'none') {
  const sample = sampleVotes[slug];
  const agree = (sample?.agree ?? 0) + Number(vote === 'agree');
  const disagree = (sample?.disagree ?? 0) + Number(vote === 'disagree');
  const total = agree + disagree;
  const agreePercent = total ? Math.round(100 * agree / total) : 0;
  const disagreePercent = total ? 100 - agreePercent : 0;
  return { agree, disagree, total, agreePercent, disagreePercent, sample: Boolean(sample), vote };
}

export function opinionSummary(opinion) {
  return opinion.total ? `${opinion.agreePercent}% agree · ${opinion.disagreePercent}% disagree` : 'No votes yet';
}

export function opinionSource(opinion) {
  if (opinion.sample) return opinion.vote === 'none' ? 'Sample votes' : 'Sample votes + your vote';
  return opinion.total ? 'Your vote on this device' : 'Cast the first vote';
}

export function opinionFill(opinion, compact) {
  const extent = compact ? 360 : 180;
  const start = compact ? 0 : 270;
  const cut = opinion.total ? (opinion.agree / opinion.total) * extent : 0;
  const divider = Math.min(2, cut / 2, (extent - cut) / 2);
  const agree = 'var(--color-accent)';
  const disagree = 'var(--opinion-disagree)';
  let stops = `var(--color-accent-tint) 0deg ${extent}deg`;
  if (opinion.total) {
    stops = opinion.disagree === 0 ? `${agree} 0deg ${extent}deg`
      : opinion.agree === 0 ? `${disagree} 0deg ${extent}deg`
      : `${agree} 0deg ${cut - divider}deg, var(--color-paper) ${cut - divider}deg ${cut + divider}deg, ${disagree} ${cut + divider}deg ${extent}deg`;
  }
  return `conic-gradient(from ${start}deg, ${stops}${compact ? '' : ', transparent 180deg 360deg'})`;
}
