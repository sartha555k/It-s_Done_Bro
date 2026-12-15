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
  return { agree, disagree, total, sample: Boolean(sample), vote };
}

export function opinionSummary(opinion) {
  return opinion.total ? `${opinion.agree} agree · ${opinion.disagree} disagree` : 'No votes yet';
}

export function opinionSource(opinion) {
  if (opinion.sample) return opinion.vote === 'none' ? 'Sample votes' : 'Sample votes + your vote';
  return opinion.total ? 'Your vote on this device' : 'Cast the first vote';
}

export function opinionFill(opinion, fullCircle) {
  const extent = fullCircle ? 360 : 180;
  const start = fullCircle ? 0 : 270;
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
  return `conic-gradient(from ${start}deg, ${stops}${fullCircle ? '' : ', transparent 180deg 360deg'})`;
}
